/**
 * 브라우저 안에서 YOLO(ONNX)로 좌석에 사람이 있는지 판정.
 * 모델·전처리·판정 기준은 백엔드 .github/docs/yolo/decisions.md 2장과 같게 맞춤.
 * - 입력 320×320 고정, letterbox(회색 114), RGB, 0~1 정규화, NCHW
 * - 출력 [1, 84, 2100] = [cx, cy, w, h, 클래스 80개 점수]. person = 클래스 0
 * - person 점수 0.5 이상인 박스가 있으면 있음. 최고 점수만 보면 되므로 NMS는 생략(NMS는 최고 점수 박스를 지우지 않음)
 * 영상 프레임은 이 모듈 밖으로 나가지 않음
 */
import type { InferenceSession, Tensor } from 'onnxruntime-web'
import wasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url'

/** vision_model_versions.name. 백엔드 적재 명령(app/domains/exam/seed.py)의 기본값과 같음 */
export const MODEL_VERSION = 'yolov8n-int8-v1'
const MODEL_URL = '/models/yolov8n_int8_320.onnx'
const INPUT_SIZE = 320
const LETTERBOX_GRAY = 114
const PERSON_THRESHOLD = 0.5
const PERSON_CLASS = 0
const BOX_FIELDS = 4

type Ort = typeof import('onnxruntime-web/wasm')

export interface Detection {
  /** person 최고 점수(0~1) */
  personScore: number
  present: boolean
}

export class SeatDetector {
  private readonly canvas = document.createElement('canvas')
  private readonly context: CanvasRenderingContext2D
  private readonly ort: Ort
  private readonly session: InferenceSession

  private constructor(ort: Ort, session: InferenceSession) {
    this.ort = ort
    this.session = session
    this.canvas.width = INPUT_SIZE
    this.canvas.height = INPUT_SIZE
    const context = this.canvas.getContext('2d', { willReadFrequently: true })
    if (!context) throw new Error('canvas 2d context를 만들 수 없습니다.')
    this.context = context
  }

  /** 모델과 WASM 런타임을 처음 한 번 내려받음(약 3.6MB + 런타임) */
  static async load(): Promise<SeatDetector> {
    // 시험 화면에서만 쓰므로 필요할 때 불러와 첫 화면 번들에서 뺌
    const ort = await import('onnxruntime-web/wasm')
    ort.env.wasm.wasmPaths = { wasm: wasmUrl }
    // 멀티 스레드는 crossOriginIsolated 헤더가 필요해 단일 스레드로 고정
    ort.env.wasm.numThreads = 1
    const session = await ort.InferenceSession.create(MODEL_URL, { executionProviders: ['wasm'] })
    return new SeatDetector(ort, session)
  }

  async detect(video: HTMLVideoElement): Promise<Detection> {
    const input = this.preprocess(video)
    const outputs = await this.session.run({ [this.session.inputNames[0]]: input })
    const output = outputs[this.session.outputNames[0]]
    const personScore = maxPersonScore(output)
    input.dispose()
    output.dispose()
    return { personScore, present: personScore >= PERSON_THRESHOLD }
  }

  async release(): Promise<void> {
    await this.session.release()
  }

  private preprocess(video: HTMLVideoElement): Tensor {
    const { videoWidth: width, videoHeight: height } = video
    const scale = Math.min(INPUT_SIZE / width, INPUT_SIZE / height)
    const drawWidth = Math.round(width * scale)
    const drawHeight = Math.round(height * scale)
    const ctx = this.context
    ctx.fillStyle = `rgb(${LETTERBOX_GRAY}, ${LETTERBOX_GRAY}, ${LETTERBOX_GRAY})`
    ctx.fillRect(0, 0, INPUT_SIZE, INPUT_SIZE)
    // 측정 스크립트(tools/yolo/yolo_common.py preprocess)와 같은 정수 오프셋
    const left = Math.floor((INPUT_SIZE - drawWidth) / 2)
    const top = Math.floor((INPUT_SIZE - drawHeight) / 2)
    ctx.drawImage(video, left, top, drawWidth, drawHeight)

    const { data } = ctx.getImageData(0, 0, INPUT_SIZE, INPUT_SIZE)
    const area = INPUT_SIZE * INPUT_SIZE
    const chw = new Float32Array(3 * area)
    for (let i = 0; i < area; i += 1) {
      chw[i] = data[i * 4] / 255
      chw[area + i] = data[i * 4 + 1] / 255
      chw[2 * area + i] = data[i * 4 + 2] / 255
    }
    return new this.ort.Tensor('float32', chw, [1, 3, INPUT_SIZE, INPUT_SIZE])
  }
}

/** 출력 [1, 4 + 클래스 수, 앵커 수]에서 person 점수의 최댓값 */
function maxPersonScore(output: Tensor): number {
  const [, , anchors] = output.dims
  const data = output.data as Float32Array
  const offset = (BOX_FIELDS + PERSON_CLASS) * anchors
  let best = 0
  for (let i = 0; i < anchors; i += 1) {
    const score = data[offset + i]
    if (score > best) best = score
  }
  return best
}
