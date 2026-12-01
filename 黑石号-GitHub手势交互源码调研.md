# 黑石号寻宝：GitHub源码调研与开发建议

调研日期：2026-11-02。方法：搜索GitHub项目，读取具体源文件，对照官方API文档。仅做源码审阅，没有安装、运行第三方项目，也没有修改现有网站。以下性能目标与参数均为本项目建议，未经设备实测。

## 1. 结论

采用分层图片构建2.5D夜航场景，MediaPipe Tasks Vision识别摄像头手势，游戏状态机处理寻宝，文物鉴赏页加载真正GLB模型。无需为第一版引入Python服务器或训练自定义模型。

现有PNG主体可左右移动、缩放和产生有限视差，但不能呈现船体未绘制的背面；真正绕船观察必须使用3D船模型或多角度素材。透明器物PNG也无法替代完整3D文物模型。

## 2. 核对过的项目

### A. MediaPipe官方Web示例：优先参考
仓库：https://github.com/google-ai-edge/mediapipe-samples-web
源文件：https://github.com/google-ai-edge/mediapipe-samples-web/blob/main/src/workers/gesture-recognizer.worker.ts
官方文档：https://developers.google.com/edge/mediapipe/solutions/vision/gesture_recognizer/web_js
许可证：仓库API检测为Apache-2.0，该文件也包含许可证头。

实际实现：在Worker里初始化GestureRecognizer，处理DETECT_VIDEO消息，将bitmap和timestampMs传给recognizeForVideo，处理完调用bitmap.close，再将检测结果和推理耗时发给主线程。推理与网页UI分离，可借鉴其资源释放与错误回传方式。

黑石号使用：Closed_Fist负责握拳，Open_Palm负责张掌；捏合不是内置手势类别，应使用手部关键点另外计算。官方模型同时提供手势、左右手和21个手部关键点。实际开发需固定依赖、WASM和模型版本，并测试CPU/GPU方案；不要未经测试断言GPU必然更快。

### B. threejs-handtracking-101：适合学最小闭环
仓库：https://github.com/collidingScopes/threejs-handtracking-101
源文件：https://github.com/collidingScopes/threejs-handtracking-101/blob/main/index.html
实际实现：同一HTML中初始化摄像头、MediaPipe Hands、Three.js球体；计算拇指4号点与食指8号点的距离，映射缩放并插值平滑；另一个手指靠近球体后改变颜色，设置500ms冷却。

优点：结构直观，容易理解摄像头如何驱动画面。
局限：使用旧Hands接口和Three.js r128；以固定距离阈值判断捏合；近似将指尖映射到固定世界平面，不能直接用于复杂船舱遮挡。README描述的左右手分工与实际代码也有差异，应以源码和测试为准。
许可：此次GitHub API未检测到许可证；借鉴方法，直接复用前另外确认授权。

### C. Earth-in-Your-Hand：适合学移动和平滑
仓库：https://github.com/n07eo/Earth-in-Your-Hand
源文件：https://github.com/n07eo/Earth-in-Your-Hand/blob/main/index.html
实际实现：食指位置映射球体目标位置；握拳时将旋转速度设零；目标位置和尺寸插值；旋转速度乘摩擦系数逐步衰减。

需要改进：握拳检测直接比较指尖与指关节的y坐标，倾斜手掌时容易受影响；左右手标签在代码中被交换，属于其自身镜像处理，不能照搬；固定每帧摩擦和平滑系数使不同帧率设备感觉不同。
许可：此次API未检测到许可证。

### D. connect4-webgl-mediapipe：适合学手势与游戏状态的衔接
仓库：https://github.com/amir-hossein-khodaei/connect4-webgl-mediapipe
源文件：https://github.com/amir-hossein-khodaei/connect4-webgl-mediapipe/blob/master/src/components/vision/HandController.jsx
实际实现：React组件启动摄像头与Hands；isProcessingRef阻止并发推理；从游戏Store读取playing状态；握拳连续数帧后进入瞄准，张手连续数帧后落子；退出时停止视频轨道、关闭Hands、取消动画。
许可证：仓库API标为MIT。

黑石号可借鉴：手势只在正确游戏阶段生效，张手后才能重新触发，退出释放摄像头。
不能照搬：手指到腕点的固定0.25阈值缺乏手掌尺度归一化；3帧、5帧这种判定会随帧率改变等待时间，应改为毫秒；异步启动应有每次会话的取消令牌，组件卸载后的晚到视频流也必须关闭，避免只清理已存在资源。

### E. google/model-viewer：适合文物鉴赏页
仓库：https://github.com/google/model-viewer
实际读取：https://github.com/google/model-viewer/blob/master/packages/model-viewer/src/features/controls.ts
示例：https://modelviewer.dev/examples/stagingandcameras/

源码提供cameraOrbit、getCameraOrbit和jumpCameraToGoal等接口；可以在捏合移动时控制观察角度，保留鼠标和触屏操作。它是查看模型的组件，不是识别摄像头手势的组件，手势适配层仍需自己写。如果后续需要复杂场景光照、多个物体和局部材质切换，可统一使用Three.js查看器。
原理：相机绕物体转与旋转物体均可实现查看效果；界面应告知实际控制含义。每圈为360度，可无限连续旋转。

## 3. 搜到但不适合直接当寻宝模板的项目

仓库：https://github.com/SUMAIRDERO62/island-escape-3d
实际源码：
- https://github.com/SUMAIRDERO62/island-escape-3d/blob/main/src/core/Game.js
- https://github.com/SUMAIRDERO62/island-escape-3d/blob/main/src/core/GameState.js
- https://github.com/SUMAIRDERO62/island-escape-3d/blob/main/src/systems/StorageSystem.js

README介绍为岛屿寻宝，但所读取Game.js的核心是移动跑道、加速、无人机、障碍和能量晶体收集，StorageSystem使用neonRush3D键名。不能仅凭仓库标题当作已完成的寻宝系统。可学习其输入、场景、状态、存储分模块与质量分档，但需要重新设计探索逻辑。API未检测到许可证。

此次没有确认到一个同时完整覆盖“摄像头手势、黑石号船舱探索、文物3D鉴赏”的现成项目，以上应组合借鉴。

## 4. 黑石号代码建议

### 4.1 模块分工
建议采用Vite + TypeScript，普通DOM界面即可；已有React项目则沿用React，不为手势功能另迁移框架。

src/
  input/camera.ts          用户主动启用、错误与关闭、会话取消
  input/gesture.worker.ts 模型推理与帧释放
  input/gesture-adapter.ts 尺度归一化、镜像、平滑和稳定手ID
  input/pointer-adapter.ts 鼠标/触屏转成相同的操作命令
  game/machine.ts         校准、探索、打捞、揭示、鉴赏、暂停
  game/treasures.ts       文物ID、位置、线索、解锁条件
  game/picking.ts         热点命中与遮挡判定
  scene/ship-scene.ts     船体、背景、热点共用坐标变换
  viewer/artifact.ts      GLB加载、旋转、缩放、热点、资源释放
  storage/progress.ts     带版本的存档与安全降级

输入层输出 pan、zoom、confirm、grabStart、grabMove、grabEnd 等命令，游戏逻辑不直接依赖摄像头。这样鼠标、触屏与手势可以复用同一套玩法。

### 4.2 寻宝状态
calibrating → exploring → holding → revealing → inspecting → exploring。
paused保存原状态；completing只在全部文物达成条件时进入。
只有exploring/holding允许握拳打捞；revealing屏蔽重复输入；inspecting只接受鉴赏操作。切换状态与丢失手部时清空捏合锚点、握拳计时和双手缩放基准。

### 4.3 手势如何更稳
- 掌心用腕点和掌指关节中心，避免握拳动作改变指尖位置导致光标跳走。
- 用手掌宽度归一化指尖距离；图像坐标x、y应先处理宽高比，不直接把两轴归一化值当相同物理尺度。
- 捏合开始与松开使用两个阈值，避免边界反复开关；阈值需教学校准。
- 抓取开始保存初始位置与角度，使用相对位移旋转，而不是按手的绝对屏幕位置重设角度。
- 持续握拳约800到1000ms作为首轮测试参数，并显示进度。换目标、手丢失、页面隐藏或暂停即取消；解锁后必须张手才能再次打捞。
- 双手按稳定ID或空间邻近匹配，不能假设检测结果数组第0只手永远相同。
- 对异步结果检查时间戳，过期数据不能继续积累握拳时长。手丢失时冻结，不沿用上一帧动作。
- 所有时长使用毫秒，不使用帧数。
- 平滑采用alpha = 1 - exp(-lambda * dt)，使不同帧率下响应接近一致。
以上数值与策略为我们的网站设计建议，不是已验证通用标准。

### 4.4 2.5D命中如何写
不要把宝物按钮固定在屏幕百分比。船体和热点放入同一容器，使用同一个平移缩放变换。命中时将指针通过逆变换转回船体局部坐标，才比较热点位置。画面object-fit:cover造成的裁剪、镜像与摄像头坐标也需一起处理。遇到前景遮挡，用显式区域掩膜和层级规则判断。

若升级为真实3D，用Raycaster获取最先命中的表面，并检查其是否属于宝物；仅检测宝物对象会穿透挡住它的货箱。必要时区分可拾取Mesh与遮挡Mesh，结合距离门槛，避免隔船取物。
官方文档：https://threejs.org/docs/pages/Raycaster.html

### 4.5 性能与加载
渲染可争取60fps，手势推理先按15至30fps范围测试，按实际耗时自适应。Worker忙时只保留最新帧，不排队发送所有帧；成功失败都要关闭ImageBitmap，退出时关闭模型与轨道，页面隐藏暂停处理。主线程传帧失败也要释放帧并解除busy标志。
优先测试640×480摄像头输入；不要因为网页高清就强求1080p识别。模型资源、WASM与依赖固定版本且部署到可访问地址。不要每帧触发React整页更新；用ref保存瞬时手势，只更新必要UI。GLB按文物懒加载，WebGL资源退出时dispose。模型、贴图、环境光与曝光共同决定陶瓷观感，不能用强泛光掩盖材质。

## 5. 原创示例：握拳持续确认门闩

以下为独立核心逻辑示意，不是任何仓库复制代码，也不是完整可运行网站。调用者必须给每个新识别结果递增timestampMs，不可用同一识别结果反复tick；targetId来自已完成距离与遮挡检查的拾取器。用户在有效候选目标上张掌后才武装。

```js
class TreasureConfirmGate {
  constructor({ holdMs = 900, maxGapMs = 180 } = {}) {
    this.holdMs = holdMs;
    this.maxGapMs = maxGapMs;
    this.reset();
  }

  reset() {
    this.target = null;
    this.startedAt = null;
    this.lastSample = -Infinity;
    this.armed = false;
  }

  update({ mode, targetId, gesture, score, timestampMs }) {
    if (!Number.isFinite(timestampMs) ||
        timestampMs <= this.lastSample) return { progress: 0 };

    const gap = timestampMs - this.lastSample;
    const changed = targetId !== this.target;
    this.lastSample = timestampMs;

    if (mode !== "exploring" || !targetId) {
      this.target = null;
      this.startedAt = null;
      this.armed = false;
      return { progress: 0 };
    }

    if (changed || gap > this.maxGapMs) {
      this.startedAt = null;
      this.armed = false;
    }
    this.target = targetId;

    if (score < 0.75) {
      this.startedAt = null;
      this.armed = false;
      return { progress: 0 };
    }

    if (gesture === "Open_Palm") {
      this.armed = true;
      this.startedAt = null;
      return { progress: 0 };
    }

    if (gesture !== "Closed_Fist" || !this.armed) {
      this.startedAt = null;
      return { progress: 0 };
    }

    this.startedAt ??= timestampMs;
    const progress = Math.min(
      1, (timestampMs - this.startedAt) / this.holdMs
    );
    if (progress < 1) return { progress };

    this.armed = false;
    this.startedAt = null;
    return { progress: 1, unlockId: targetId };
  }
}
```

生产环境中，暂停、无手、摄像头关闭都应主动reset；unlockId交给状态机处理，状态机再检查是否已收集，避免重复领奖。score=0.75、gap=180ms仅是起始参数，应以真实识别频率和光照测试调整。低置信度立即取消属于偏保守体验，也可增加短容忍窗但不能继续累计陈旧帧。

## 6. 先做哪些
1. 用现有背景和透明船体，完成鼠标拖动、缩放、三个热点与存档。
2. 独立手势教学页验证移动、握拳和捏合，提供校准与错误反馈。
3. 把手势接到鼠标已验证的统一命令接口。
4. 用一个合规GLB完成真实旋转与热点；模型未准备前明确显示示意图。
5. 测试换目标、遮挡、手丢失、连续握拳、暂停恢复、摄像头拒绝和重复返回页面。
6. 最后补充镜头转场、水面、音效、图鉴和通关纪念卡。

资料使用范围：已核实部分源文件与仓库元信息；许可证未检测到不等于绝对不存在，应在直接复制前检查目标文件和版本。未引用来源中声称的识别率或FPS作为黑石号项目的性能保证。

