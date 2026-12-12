/**
 * 自动生成文件 —— 请勿手工编辑。
 * 由 scripts/sync-models.mjs 在构建前生成。
 * 静态 import 的好处：运行期不需要 fetch 任何清单文件，零 404。
 */

export const MODEL_INDEX = {
  "files": {
    "bear_mug.glb": {
      "bytes": 184464,
      "animations": [],
      "hasSkin": false,
      "boneNames": []
    },
    "bedrail.glb": {
      "bytes": 184204,
      "animations": [],
      "hasSkin": false,
      "boneNames": []
    },
    "call_bell.glb": {
      "bytes": 240048,
      "animations": [],
      "hasSkin": false,
      "boneNames": []
    },
    "fruit_grape.glb": {
      "bytes": 201520,
      "animations": [],
      "hasSkin": false,
      "boneNames": []
    },
    "fruit_mango.glb": {
      "bytes": 221744,
      "animations": [],
      "hasSkin": false,
      "boneNames": []
    },
    "fruit_tray.glb": {
      "bytes": 234052,
      "animations": [],
      "hasSkin": false,
      "boneNames": []
    },
    "fruit_watermelon.glb": {
      "bytes": 247640,
      "animations": [],
      "hasSkin": false,
      "boneNames": []
    },
    "girl.glb": {
      "bytes": 421412,
      "animations": [],
      "hasSkin": false,
      "boneNames": []
    },
    "hospital_bed.glb": {
      "bytes": 520072,
      "animations": [],
      "hasSkin": false,
      "boneNames": []
    },
    "hourglass.glb": {
      "bytes": 213060,
      "animations": [],
      "hasSkin": false,
      "boneNames": []
    },
    "med_bottle.glb": {
      "bytes": 210536,
      "animations": [],
      "hasSkin": false,
      "boneNames": []
    },
    "mom.glb": {
      "bytes": 7193396,
      "animations": [
        "Armature",
        "idle_tired",
        "lean_feed",
        "panic_hug",
        "turn_phone",
        "mocap_1",
        "mocap_2",
        "mocap_3",
        "mocap_4"
      ],
      "hasSkin": true,
      "boneNames": [
        "RightHandThumb4",
        "RightHandThumb3",
        "RightHandThumb2",
        "RightHandThumb1",
        "RightHandIndex4",
        "RightHandIndex3",
        "RightHandIndex2",
        "RightHandIndex1",
        "RightHandMiddle4",
        "RightHandMiddle3",
        "RightHandMiddle2",
        "RightHandMiddle1",
        "RightHandRing4",
        "RightHandRing3",
        "RightHandRing2",
        "RightHandRing1",
        "RightHandPinky4",
        "RightHandPinky3",
        "RightHandPinky2",
        "RightHandPinky1",
        "RightHand"
      ]
    },
    "mug_shards.glb": {
      "bytes": 192996,
      "animations": [],
      "hasSkin": false,
      "boneNames": []
    },
    "nightstand.glb": {
      "bytes": 209636,
      "animations": [],
      "hasSkin": false,
      "boneNames": []
    },
    "pill_spoon.glb": {
      "bytes": 220448,
      "animations": [],
      "hasSkin": false,
      "boneNames": []
    },
    "toddler_hand_r.glb": {
      "bytes": 199732,
      "animations": [],
      "hasSkin": false,
      "boneNames": []
    }
  },
  "mom": {
    "primary": "mom.glb",
    "primarySkinned": true,
    "slots": {
      "idle_tired": {
        "file": "mom.glb",
        "clip": "idle_tired",
        "clipIndex": 1,
        "source": "primary"
      },
      "lean_feed": {
        "file": "mom.glb",
        "clip": "lean_feed",
        "clipIndex": 2,
        "source": "primary"
      },
      "turn_phone": {
        "file": "mom.glb",
        "clip": "turn_phone",
        "clipIndex": 4,
        "source": "primary"
      },
      "panic_hug": {
        "file": "mom.glb",
        "clip": "panic_hug",
        "clipIndex": 3,
        "source": "primary"
      }
    }
  }
};

export const MODEL_FILE_NAMES = Object.keys(MODEL_INDEX.files);

/** 该文件是否真实存在于 public/models/（清单外 = 绝不发起请求） */
export function hasModelFile(name) {
  return Object.prototype.hasOwnProperty.call(MODEL_INDEX.files, name);
}
