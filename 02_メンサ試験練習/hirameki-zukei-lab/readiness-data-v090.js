/* AI/automated evidence only; never Human Review or device approval. */
window.LabReadinessData={
  "issues": [
    {
      "id": "G-gen-3-C-lcciu8",
      "generatorVersion": "gen-3",
      "seed": "v071-quality-compound-c-84",
      "ruleId": "CMP-C-HALF-AND",
      "source": "v0.7.3",
      "category": "B",
      "reasons": [
        "既知マスを満たす候補が別の選択肢へ到達します。自然さは人の確認待ち。"
      ],
      "parameters": {
        "group": "compound-c",
        "axis": "rows",
        "rotation": 180,
        "operation": "and",
        "mark": "circle",
        "pairs": [
          {
            "a": [
              3,
              4,
              5,
              7
            ],
            "b": [
              0,
              3,
              6
            ],
            "result": [
              3
            ]
          },
          {
            "a": [
              0,
              8
            ],
            "b": [
              0,
              1,
              7
            ],
            "result": [
              0
            ]
          },
          {
            "a": [
              2,
              3,
              4,
              7
            ],
            "b": [
              1,
              3,
              5,
              6
            ],
            "result": [
              1,
              5,
              6
            ]
          }
        ],
        "transformOrder": [
          "rotate-left",
          "overlay-with-center"
        ],
        "experimental": true,
        "oracleScope": {
          "rotations": [
            90,
            -90,
            180
          ],
          "operations": [
            "or",
            "and",
            "xor"
          ]
        },
        "oracleMatches": [
          {
            "rotation": 180,
            "operation": "and"
          }
        ],
        "generationAttempt": 0
      },
      "alternatives": [
        {
          "angle": 0,
          "operation": "and",
          "predicted": [
            3
          ],
          "choiceIds": [
            "a"
          ]
        },
        {
          "angle": 180,
          "operation": "and",
          "predicted": [
            1,
            5,
            6
          ],
          "choiceIds": [
            "d"
          ]
        }
      ],
      "aliasSeed": "v071-quality-compound-c-84-v090-same-conditions",
      "disposition": "新規REJECT・旧スナップショット保持・隔離解除なし"
    },
    {
      "id": "G-gen-3-C-1etihtu",
      "generatorVersion": "gen-3",
      "seed": "v071-quality-compound-c-90",
      "ruleId": "CMP-C-CCW-AND",
      "source": "v0.7.3",
      "category": "B",
      "reasons": [
        "既知マスを満たす候補が別の選択肢へ到達します。自然さは人の確認待ち。"
      ],
      "parameters": {
        "group": "compound-c",
        "axis": "rows",
        "rotation": -90,
        "operation": "and",
        "mark": "square",
        "pairs": [
          {
            "a": [
              1,
              3,
              7,
              8
            ],
            "b": [
              0,
              3,
              6
            ],
            "result": [
              3
            ]
          },
          {
            "a": [
              1,
              2,
              4,
              8
            ],
            "b": [
              2,
              5
            ],
            "result": [
              2
            ]
          },
          {
            "a": [
              1,
              4,
              7
            ],
            "b": [
              5,
              6,
              7,
              8
            ],
            "result": [
              5
            ]
          }
        ],
        "transformOrder": [
          "rotate-left",
          "overlay-with-center"
        ],
        "experimental": true,
        "oracleScope": {
          "rotations": [
            90,
            -90,
            180
          ],
          "operations": [
            "or",
            "and",
            "xor"
          ]
        },
        "oracleMatches": [
          {
            "rotation": -90,
            "operation": "and"
          }
        ],
        "generationAttempt": 1
      },
      "alternatives": [
        {
          "angle": 0,
          "operation": "and",
          "predicted": [
            7
          ],
          "choiceIds": [
            "a"
          ]
        },
        {
          "angle": 270,
          "operation": "and",
          "predicted": [
            5
          ],
          "choiceIds": [
            "d"
          ]
        }
      ],
      "aliasSeed": "v071-quality-compound-c-90-v090-same-conditions",
      "disposition": "新規REJECT・旧スナップショット保持・隔離解除なし"
    },
    {
      "id": "G-gen-3-C-d13qs0",
      "generatorVersion": "gen-3",
      "seed": "v071-quality-compound-c-255",
      "ruleId": "CMP-C-HALF-OR",
      "source": "v0.7.3",
      "category": "C",
      "reasons": [
        "既知マスを満たす候補が4択にない別の結果を予測します。例から規則を区別できません。"
      ],
      "parameters": {
        "group": "compound-c",
        "axis": "rows",
        "rotation": 180,
        "operation": "or",
        "mark": "circle",
        "pairs": [
          {
            "a": [
              5,
              8
            ],
            "b": [
              3,
              5
            ],
            "result": [
              0,
              3,
              5
            ]
          },
          {
            "a": [
              0,
              7
            ],
            "b": [
              1,
              4,
              7
            ],
            "result": [
              1,
              4,
              7,
              8
            ]
          },
          {
            "a": [
              0,
              2,
              3,
              8
            ],
            "b": [
              3,
              4,
              6,
              7
            ],
            "result": [
              0,
              3,
              4,
              5,
              6,
              7,
              8
            ]
          }
        ],
        "transformOrder": [
          "rotate-left",
          "overlay-with-center"
        ],
        "experimental": true,
        "oracleScope": {
          "rotations": [
            90,
            -90,
            180
          ],
          "operations": [
            "or",
            "and",
            "xor"
          ]
        },
        "oracleMatches": [
          {
            "rotation": 180,
            "operation": "or"
          }
        ],
        "generationAttempt": 0
      },
      "alternatives": [
        {
          "angle": 180,
          "operation": "or",
          "predicted": [
            0,
            3,
            4,
            5,
            6,
            7,
            8
          ],
          "choiceIds": [
            "a"
          ]
        },
        {
          "angle": 180,
          "operation": "or",
          "order": "重ね合わせ→結果を回転",
          "predicted": [
            0,
            1,
            2,
            4,
            5,
            6,
            8
          ],
          "choiceIds": []
        }
      ],
      "aliasSeed": "v071-quality-compound-c-255-v090-same-conditions",
      "disposition": "新規REJECT・旧スナップショット保持・隔離解除なし"
    },
    {
      "id": "G-gen-3-C-1y8oaz3",
      "generatorVersion": "gen-3",
      "seed": "v071-quality-compound-c-261",
      "ruleId": "CMP-C-HALF-AND",
      "source": "v0.7.3",
      "category": "B",
      "reasons": [
        "既知マスを満たす候補が別の選択肢へ到達します。自然さは人の確認待ち。"
      ],
      "parameters": {
        "group": "compound-c",
        "axis": "rows",
        "rotation": 180,
        "operation": "and",
        "mark": "triangle",
        "pairs": [
          {
            "a": [
              0,
              8
            ],
            "b": [
              0,
              3,
              4
            ],
            "result": [
              0
            ]
          },
          {
            "a": [
              3,
              4,
              5,
              6
            ],
            "b": [
              4,
              5,
              7,
              8
            ],
            "result": [
              4,
              5
            ]
          },
          {
            "a": [
              1,
              3,
              5,
              6
            ],
            "b": [
              2,
              4,
              8
            ],
            "result": [
              2
            ]
          }
        ],
        "transformOrder": [
          "rotate-left",
          "overlay-with-center"
        ],
        "experimental": true,
        "oracleScope": {
          "rotations": [
            90,
            -90,
            180
          ],
          "operations": [
            "or",
            "and",
            "xor"
          ]
        },
        "oracleMatches": [
          {
            "rotation": 180,
            "operation": "and"
          }
        ],
        "generationAttempt": 0
      },
      "alternatives": [
        {
          "angle": 0,
          "operation": "and",
          "predicted": [],
          "choiceIds": [
            "b"
          ]
        },
        {
          "angle": 180,
          "operation": "and",
          "predicted": [
            2
          ],
          "choiceIds": [
            "a"
          ]
        }
      ],
      "aliasSeed": "v071-quality-compound-c-261-v090-same-conditions",
      "disposition": "新規REJECT・旧スナップショット保持・隔離解除なし"
    },
    {
      "id": "G-gen-3-C-anne93",
      "generatorVersion": "gen-3",
      "seed": "v071-quality-compound-c-269",
      "ruleId": "CMP-C-HALF-AND",
      "source": "v0.7.3",
      "category": "B",
      "reasons": [
        "既知マスを満たす候補が別の選択肢へ到達します。自然さは人の確認待ち。"
      ],
      "parameters": {
        "group": "compound-c",
        "axis": "rows",
        "rotation": 180,
        "operation": "and",
        "mark": "triangle",
        "pairs": [
          {
            "a": [
              2,
              6
            ],
            "b": [
              2,
              3,
              6
            ],
            "result": [
              2,
              6
            ]
          },
          {
            "a": [
              0,
              3,
              4,
              7
            ],
            "b": [
              3,
              4,
              5,
              6
            ],
            "result": [
              4,
              5
            ]
          },
          {
            "a": [
              5,
              7
            ],
            "b": [
              1,
              3,
              8
            ],
            "result": [
              1,
              3
            ]
          }
        ],
        "transformOrder": [
          "rotate-left",
          "overlay-with-center"
        ],
        "experimental": true,
        "oracleScope": {
          "rotations": [
            90,
            -90,
            180
          ],
          "operations": [
            "or",
            "and",
            "xor"
          ]
        },
        "oracleMatches": [
          {
            "rotation": 180,
            "operation": "and"
          }
        ],
        "generationAttempt": 0
      },
      "alternatives": [
        {
          "angle": 180,
          "operation": "and",
          "predicted": [
            1,
            3
          ],
          "choiceIds": [
            "a"
          ]
        },
        {
          "angle": 180,
          "operation": "and",
          "order": "重ね合わせ→結果を回転",
          "predicted": [],
          "choiceIds": [
            "b"
          ]
        }
      ],
      "aliasSeed": "v071-quality-compound-c-269-v090-same-conditions",
      "disposition": "新規REJECT・旧スナップショット保持・隔離解除なし"
    },
    {
      "id": "G-gen-3-C-otwgkw",
      "generatorVersion": "gen-3",
      "seed": "v071-quality-compound-c-282",
      "ruleId": "CMP-C-HALF-OR",
      "source": "v0.7.3",
      "category": "B",
      "reasons": [
        "既知マスを満たす候補が別の選択肢へ到達します。自然さは人の確認待ち。"
      ],
      "parameters": {
        "group": "compound-c",
        "axis": "rows",
        "rotation": 180,
        "operation": "or",
        "mark": "triangle",
        "pairs": [
          {
            "a": [
              1,
              2,
              7
            ],
            "b": [
              2,
              6,
              7,
              8
            ],
            "result": [
              1,
              2,
              6,
              7,
              8
            ]
          },
          {
            "a": [
              1,
              3,
              7
            ],
            "b": [
              3,
              4,
              5
            ],
            "result": [
              1,
              3,
              4,
              5,
              7
            ]
          },
          {
            "a": [
              7,
              8
            ],
            "b": [
              0,
              5,
              6
            ],
            "result": [
              0,
              1,
              5,
              6
            ]
          }
        ],
        "transformOrder": [
          "rotate-left",
          "overlay-with-center"
        ],
        "experimental": true,
        "oracleScope": {
          "rotations": [
            90,
            -90,
            180
          ],
          "operations": [
            "or",
            "and",
            "xor"
          ]
        },
        "oracleMatches": [
          {
            "rotation": 180,
            "operation": "or"
          }
        ],
        "generationAttempt": 0
      },
      "alternatives": [
        {
          "angle": 0,
          "operation": "or",
          "predicted": [
            0,
            5,
            6,
            7,
            8
          ],
          "choiceIds": [
            "b"
          ]
        },
        {
          "angle": 180,
          "operation": "or",
          "predicted": [
            0,
            1,
            5,
            6
          ],
          "choiceIds": [
            "d"
          ]
        }
      ],
      "aliasSeed": "v071-quality-compound-c-282-v090-same-conditions",
      "disposition": "新規REJECT・旧スナップショット保持・隔離解除なし"
    },
    {
      "id": "G-gen-3-C-1pvunqx",
      "generatorVersion": "gen-3",
      "seed": "v071-quality-compound-c-304",
      "ruleId": "CMP-C-CW-AND",
      "source": "v0.7.3",
      "category": "B",
      "reasons": [
        "既知マスを満たす候補が別の選択肢へ到達します。自然さは人の確認待ち。"
      ],
      "parameters": {
        "group": "compound-c",
        "axis": "rows",
        "rotation": 90,
        "operation": "and",
        "mark": "square",
        "pairs": [
          {
            "a": [
              3,
              4,
              6,
              7
            ],
            "b": [
              1,
              7,
              8
            ],
            "result": [
              1
            ]
          },
          {
            "a": [
              0,
              1,
              2,
              4
            ],
            "b": [
              4,
              6,
              7
            ],
            "result": [
              4
            ]
          },
          {
            "a": [
              3,
              4,
              5
            ],
            "b": [
              3,
              4,
              5,
              7
            ],
            "result": [
              4,
              7
            ]
          }
        ],
        "transformOrder": [
          "rotate-left",
          "overlay-with-center"
        ],
        "experimental": true,
        "oracleScope": {
          "rotations": [
            90,
            -90,
            180
          ],
          "operations": [
            "or",
            "and",
            "xor"
          ]
        },
        "oracleMatches": [
          {
            "rotation": 90,
            "operation": "and"
          }
        ],
        "generationAttempt": 0
      },
      "alternatives": [
        {
          "angle": 90,
          "operation": "and",
          "predicted": [
            4,
            7
          ],
          "choiceIds": [
            "a"
          ]
        },
        {
          "angle": 180,
          "operation": "and",
          "order": "重ね合わせ→結果を回転",
          "predicted": [
            3,
            4,
            5
          ],
          "choiceIds": [
            "c"
          ]
        }
      ],
      "aliasSeed": "v071-quality-compound-c-304-v090-same-conditions",
      "disposition": "新規REJECT・旧スナップショット保持・隔離解除なし"
    },
    {
      "id": "G-gen-3-C-1b4res8",
      "generatorVersion": "gen-3",
      "seed": "v071-quality-compound-c-470",
      "ruleId": "CMP-C-HALF-OR",
      "source": "v0.7.3",
      "category": "B",
      "reasons": [
        "既知マスを満たす候補が別の選択肢へ到達します。自然さは人の確認待ち。"
      ],
      "parameters": {
        "group": "compound-c",
        "axis": "rows",
        "rotation": 180,
        "operation": "or",
        "mark": "square",
        "pairs": [
          {
            "a": [
              4,
              8
            ],
            "b": [
              0,
              2,
              7,
              8
            ],
            "result": [
              0,
              2,
              4,
              7,
              8
            ]
          },
          {
            "a": [
              0,
              7,
              8
            ],
            "b": [
              1,
              3,
              7
            ],
            "result": [
              0,
              1,
              3,
              7,
              8
            ]
          },
          {
            "a": [
              1,
              4
            ],
            "b": [
              1,
              3,
              4
            ],
            "result": [
              1,
              3,
              4,
              7
            ]
          }
        ],
        "transformOrder": [
          "rotate-left",
          "overlay-with-center"
        ],
        "experimental": true,
        "oracleScope": {
          "rotations": [
            90,
            -90,
            180
          ],
          "operations": [
            "or",
            "and",
            "xor"
          ]
        },
        "oracleMatches": [
          {
            "rotation": 180,
            "operation": "or"
          }
        ],
        "generationAttempt": 1
      },
      "alternatives": [
        {
          "angle": 0,
          "operation": "or",
          "predicted": [
            1,
            3,
            4
          ],
          "choiceIds": [
            "a"
          ]
        },
        {
          "angle": 180,
          "operation": "or",
          "predicted": [
            1,
            3,
            4,
            7
          ],
          "choiceIds": [
            "c"
          ]
        }
      ],
      "aliasSeed": "v071-quality-compound-c-470-v090-same-conditions",
      "disposition": "新規REJECT・旧スナップショット保持・隔離解除なし"
    },
    {
      "id": "G-gen-3-C-clgds6",
      "generatorVersion": "gen-3",
      "seed": "v071-quality-compound-c-608",
      "ruleId": "CMP-C-HALF-AND",
      "source": "v0.7.3",
      "category": "B",
      "reasons": [
        "既知マスを満たす候補が別の選択肢へ到達します。自然さは人の確認待ち。"
      ],
      "parameters": {
        "group": "compound-c",
        "axis": "rows",
        "rotation": 180,
        "operation": "and",
        "mark": "square",
        "pairs": [
          {
            "a": [
              4,
              8
            ],
            "b": [
              4,
              7
            ],
            "result": [
              4
            ]
          },
          {
            "a": [
              1,
              3,
              6,
              7
            ],
            "b": [
              0,
              4,
              7,
              8
            ],
            "result": [
              7
            ]
          },
          {
            "a": [
              0,
              5
            ],
            "b": [
              1,
              3,
              7
            ],
            "result": [
              3
            ]
          }
        ],
        "transformOrder": [
          "rotate-left",
          "overlay-with-center"
        ],
        "experimental": true,
        "oracleScope": {
          "rotations": [
            90,
            -90,
            180
          ],
          "operations": [
            "or",
            "and",
            "xor"
          ]
        },
        "oracleMatches": [
          {
            "rotation": 180,
            "operation": "and"
          }
        ],
        "generationAttempt": 4
      },
      "alternatives": [
        {
          "angle": 0,
          "operation": "and",
          "predicted": [],
          "choiceIds": [
            "b"
          ]
        },
        {
          "angle": 180,
          "operation": "and",
          "predicted": [
            3
          ],
          "choiceIds": [
            "d"
          ]
        }
      ],
      "aliasSeed": "v071-quality-compound-c-608-v090-same-conditions",
      "disposition": "新規REJECT・旧スナップショット保持・隔離解除なし"
    },
    {
      "id": "G-gen-3-C-evf6yq",
      "generatorVersion": "gen-3",
      "seed": "v071-quality-compound-c-631",
      "ruleId": "CMP-C-HALF-OR",
      "source": "v0.7.3",
      "category": "C",
      "reasons": [
        "既知マスを満たす候補が4択にない別の結果を予測します。例から規則を区別できません。"
      ],
      "parameters": {
        "group": "compound-c",
        "axis": "rows",
        "rotation": 180,
        "operation": "or",
        "mark": "triangle",
        "pairs": [
          {
            "a": [
              1,
              3,
              5,
              7
            ],
            "b": [
              1,
              3
            ],
            "result": [
              1,
              3,
              5,
              7
            ]
          },
          {
            "a": [
              4,
              7
            ],
            "b": [
              0,
              4,
              8
            ],
            "result": [
              0,
              1,
              4,
              8
            ]
          },
          {
            "a": [
              2,
              3,
              7,
              8
            ],
            "b": [
              0,
              2
            ],
            "result": [
              0,
              1,
              2,
              5,
              6
            ]
          }
        ],
        "transformOrder": [
          "rotate-left",
          "overlay-with-center"
        ],
        "experimental": true,
        "oracleScope": {
          "rotations": [
            90,
            -90,
            180
          ],
          "operations": [
            "or",
            "and",
            "xor"
          ]
        },
        "oracleMatches": [
          {
            "rotation": 180,
            "operation": "or"
          }
        ],
        "generationAttempt": 0
      },
      "alternatives": [
        {
          "angle": 180,
          "operation": "or",
          "predicted": [
            0,
            1,
            2,
            5,
            6
          ],
          "choiceIds": [
            "c"
          ]
        },
        {
          "angle": 180,
          "operation": "or",
          "order": "重ね合わせ→結果を回転",
          "predicted": [
            0,
            1,
            5,
            6,
            8
          ],
          "choiceIds": []
        }
      ],
      "aliasSeed": "v071-quality-compound-c-631-v090-same-conditions",
      "disposition": "新規REJECT・旧スナップショット保持・隔離解除なし"
    },
    {
      "id": "G-gen-3-C-knrgyx",
      "generatorVersion": "gen-3",
      "seed": "v071-quality-compound-c-818",
      "ruleId": "CMP-C-HALF-XOR",
      "source": "v0.7.3",
      "category": "C",
      "reasons": [
        "既知マスを満たす候補が4択にない別の結果を予測します。例から規則を区別できません。"
      ],
      "parameters": {
        "group": "compound-c",
        "axis": "rows",
        "rotation": 180,
        "operation": "xor",
        "mark": "triangle",
        "pairs": [
          {
            "a": [
              0,
              1,
              2,
              7
            ],
            "b": [
              0,
              3,
              5,
              8
            ],
            "result": [
              0,
              1,
              3,
              5,
              6,
              7
            ]
          },
          {
            "a": [
              0,
              1,
              6
            ],
            "b": [
              0,
              1,
              7,
              8
            ],
            "result": [
              0,
              1,
              2
            ]
          },
          {
            "a": [
              3,
              5,
              7
            ],
            "b": [
              1,
              5,
              8
            ],
            "result": [
              3,
              8
            ]
          }
        ],
        "transformOrder": [
          "rotate-left",
          "overlay-with-center"
        ],
        "experimental": true,
        "oracleScope": {
          "rotations": [
            90,
            -90,
            180
          ],
          "operations": [
            "or",
            "and",
            "xor"
          ]
        },
        "oracleMatches": [
          {
            "rotation": 180,
            "operation": "xor"
          }
        ],
        "generationAttempt": 0
      },
      "alternatives": [
        {
          "angle": 180,
          "operation": "xor",
          "predicted": [
            3,
            8
          ],
          "choiceIds": [
            "a"
          ]
        },
        {
          "angle": 180,
          "operation": "xor",
          "order": "重ね合わせ→結果を回転",
          "predicted": [
            0,
            1,
            5,
            7
          ],
          "choiceIds": []
        }
      ],
      "aliasSeed": "v071-quality-compound-c-818-v090-same-conditions",
      "disposition": "新規REJECT・旧スナップショット保持・隔離解除なし"
    },
    {
      "id": "G-gen-3-C-ahgs2n",
      "generatorVersion": "gen-3",
      "seed": "v071-quality-compound-c-908",
      "ruleId": "CMP-C-HALF-AND",
      "source": "v0.7.3",
      "category": "B",
      "reasons": [
        "既知マスを満たす候補が別の選択肢へ到達します。自然さは人の確認待ち。"
      ],
      "parameters": {
        "group": "compound-c",
        "axis": "rows",
        "rotation": 180,
        "operation": "and",
        "mark": "triangle",
        "pairs": [
          {
            "a": [
              2,
              6
            ],
            "b": [
              0,
              6,
              7
            ],
            "result": [
              6
            ]
          },
          {
            "a": [
              0,
              2,
              4,
              8
            ],
            "b": [
              1,
              3,
              8
            ],
            "result": [
              8
            ]
          },
          {
            "a": [
              3,
              4
            ],
            "b": [
              2,
              4,
              5,
              7
            ],
            "result": [
              4,
              5
            ]
          }
        ],
        "transformOrder": [
          "rotate-left",
          "overlay-with-center"
        ],
        "experimental": true,
        "oracleScope": {
          "rotations": [
            90,
            -90,
            180
          ],
          "operations": [
            "or",
            "and",
            "xor"
          ]
        },
        "oracleMatches": [
          {
            "rotation": 180,
            "operation": "and"
          }
        ],
        "generationAttempt": 0
      },
      "alternatives": [
        {
          "angle": 0,
          "operation": "and",
          "predicted": [
            4
          ],
          "choiceIds": [
            "a"
          ]
        },
        {
          "angle": 180,
          "operation": "and",
          "predicted": [
            4,
            5
          ],
          "choiceIds": [
            "d"
          ]
        }
      ],
      "aliasSeed": "v071-quality-compound-c-908-v090-same-conditions",
      "disposition": "新規REJECT・旧スナップショット保持・隔離解除なし"
    },
    {
      "id": "G-gen-3-C-1hggfsj",
      "generatorVersion": "gen-3",
      "seed": "v071-quality-compound-c-931",
      "ruleId": "CMP-C-CW-AND",
      "source": "v0.7.3",
      "category": "B",
      "reasons": [
        "既知マスを満たす候補が別の選択肢へ到達します。自然さは人の確認待ち。"
      ],
      "parameters": {
        "group": "compound-c",
        "axis": "rows",
        "rotation": 90,
        "operation": "and",
        "mark": "circle",
        "pairs": [
          {
            "a": [
              1,
              2,
              6,
              8
            ],
            "b": [
              1,
              5,
              7
            ],
            "result": [
              5
            ]
          },
          {
            "a": [
              2,
              3,
              4
            ],
            "b": [
              4,
              7
            ],
            "result": [
              4
            ]
          },
          {
            "a": [
              0,
              4,
              5,
              6
            ],
            "b": [
              2,
              3,
              8
            ],
            "result": [
              2
            ]
          }
        ],
        "transformOrder": [
          "rotate-left",
          "overlay-with-center"
        ],
        "experimental": true,
        "oracleScope": {
          "rotations": [
            90,
            -90,
            180
          ],
          "operations": [
            "or",
            "and",
            "xor"
          ]
        },
        "oracleMatches": [
          {
            "rotation": 90,
            "operation": "and"
          }
        ],
        "generationAttempt": 0
      },
      "alternatives": [
        {
          "angle": 90,
          "operation": "and",
          "predicted": [
            2
          ],
          "choiceIds": [
            "c"
          ]
        },
        {
          "angle": 90,
          "operation": "and",
          "order": "重ね合わせ→結果を回転",
          "predicted": [],
          "choiceIds": [
            "d"
          ]
        }
      ],
      "aliasSeed": "v071-quality-compound-c-931-v090-same-conditions",
      "disposition": "新規REJECT・旧スナップショット保持・隔離解除なし"
    },
    {
      "id": "G-gen-3-C-6dmnmz",
      "generatorVersion": "gen-3",
      "seed": "v080-novel-risk-166",
      "ruleId": "CMP-C-CW-AND",
      "source": "v0.8.0",
      "category": "B",
      "reasons": [
        "既知マスを満たす候補が別の選択肢へ到達します。自然さは人の確認待ち。"
      ],
      "parameters": {
        "group": "compound-c",
        "axis": "rows",
        "rotation": 90,
        "operation": "and",
        "mark": "circle",
        "pairs": [
          {
            "a": [
              0,
              6
            ],
            "b": [
              0,
              4
            ],
            "result": [
              0
            ]
          },
          {
            "a": [
              0,
              3,
              4,
              7
            ],
            "b": [
              4,
              8
            ],
            "result": [
              4
            ]
          },
          {
            "a": [
              2,
              3,
              6
            ],
            "b": [
              2,
              6,
              8
            ],
            "result": [
              8
            ]
          }
        ],
        "transformOrder": [
          "rotate-left",
          "overlay-with-center"
        ],
        "experimental": true,
        "oracleScope": {
          "rotations": [
            90,
            -90,
            180
          ],
          "operations": [
            "or",
            "and",
            "xor"
          ]
        },
        "oracleMatches": [
          {
            "rotation": 90,
            "operation": "and"
          }
        ],
        "generationAttempt": 1
      },
      "alternatives": [
        {
          "angle": 0,
          "operation": "and",
          "predicted": [
            2,
            6
          ],
          "choiceIds": [
            "a"
          ]
        },
        {
          "angle": 90,
          "operation": "and",
          "predicted": [
            8
          ],
          "choiceIds": [
            "c"
          ]
        }
      ],
      "aliasSeed": "v080-novel-risk-166-v090-same-conditions",
      "disposition": "新規REJECT・旧スナップショット保持・隔離解除なし"
    },
    {
      "id": "G-gen-3-C-d54gf3",
      "generatorVersion": "gen-3",
      "seed": "v080-novel-risk-259",
      "ruleId": "CMP-C-HALF-AND",
      "source": "v0.8.0",
      "category": "B",
      "reasons": [
        "既知マスを満たす候補が別の選択肢へ到達します。自然さは人の確認待ち。"
      ],
      "parameters": {
        "group": "compound-c",
        "axis": "rows",
        "rotation": 180,
        "operation": "and",
        "mark": "circle",
        "pairs": [
          {
            "a": [
              4,
              7
            ],
            "b": [
              2,
              4
            ],
            "result": [
              4
            ]
          },
          {
            "a": [
              0,
              8
            ],
            "b": [
              6,
              8
            ],
            "result": [
              8
            ]
          },
          {
            "a": [
              0,
              2,
              7,
              8
            ],
            "b": [
              0,
              1,
              2,
              4
            ],
            "result": [
              0,
              1
            ]
          }
        ],
        "transformOrder": [
          "rotate-left",
          "overlay-with-center"
        ],
        "experimental": true,
        "oracleScope": {
          "rotations": [
            90,
            -90,
            180
          ],
          "operations": [
            "or",
            "and",
            "xor"
          ]
        },
        "oracleMatches": [
          {
            "rotation": 180,
            "operation": "and"
          }
        ],
        "generationAttempt": 4
      },
      "alternatives": [
        {
          "angle": 0,
          "operation": "and",
          "predicted": [
            0,
            2
          ],
          "choiceIds": [
            "c"
          ]
        },
        {
          "angle": 180,
          "operation": "and",
          "predicted": [
            0,
            1
          ],
          "choiceIds": [
            "b"
          ]
        }
      ],
      "aliasSeed": "v080-novel-risk-259-v090-same-conditions",
      "disposition": "新規REJECT・旧スナップショット保持・隔離解除なし"
    },
    {
      "id": "G-gen-3-C-9axj3o",
      "generatorVersion": "gen-3",
      "seed": "v080-novel-risk-294",
      "ruleId": "CMP-C-CW-AND",
      "source": "v0.8.0",
      "category": "B",
      "reasons": [
        "既知マスを満たす候補が別の選択肢へ到達します。自然さは人の確認待ち。"
      ],
      "parameters": {
        "group": "compound-c",
        "axis": "rows",
        "rotation": 90,
        "operation": "and",
        "mark": "circle",
        "pairs": [
          {
            "a": [
              2,
              4,
              8
            ],
            "b": [
              3,
              7,
              8
            ],
            "result": [
              8
            ]
          },
          {
            "a": [
              0,
              2,
              6
            ],
            "b": [
              2,
              5
            ],
            "result": [
              2
            ]
          },
          {
            "a": [
              0,
              4,
              6,
              7
            ],
            "b": [
              2,
              7
            ],
            "result": [
              2
            ]
          }
        ],
        "transformOrder": [
          "rotate-left",
          "overlay-with-center"
        ],
        "experimental": true,
        "oracleScope": {
          "rotations": [
            90,
            -90,
            180
          ],
          "operations": [
            "or",
            "and",
            "xor"
          ]
        },
        "oracleMatches": [
          {
            "rotation": 90,
            "operation": "and"
          }
        ],
        "generationAttempt": 0
      },
      "alternatives": [
        {
          "angle": 0,
          "operation": "and",
          "predicted": [
            7
          ],
          "choiceIds": [
            "d"
          ]
        },
        {
          "angle": 90,
          "operation": "and",
          "predicted": [
            2
          ],
          "choiceIds": [
            "b"
          ]
        }
      ],
      "aliasSeed": "v080-novel-risk-294-v090-same-conditions",
      "disposition": "新規REJECT・旧スナップショット保持・隔離解除なし"
    },
    {
      "id": "G-gen-3-C-5l9vjl",
      "generatorVersion": "gen-3",
      "seed": "v080-novel-risk-312",
      "ruleId": "CMP-C-HALF-AND",
      "source": "v0.8.0",
      "category": "B",
      "reasons": [
        "既知マスを満たす候補が別の選択肢へ到達します。自然さは人の確認待ち。"
      ],
      "parameters": {
        "group": "compound-c",
        "axis": "rows",
        "rotation": 180,
        "operation": "and",
        "mark": "triangle",
        "pairs": [
          {
            "a": [
              1,
              4,
              6,
              8
            ],
            "b": [
              0,
              5,
              8
            ],
            "result": [
              0
            ]
          },
          {
            "a": [
              0,
              1,
              4,
              6
            ],
            "b": [
              1,
              3,
              5,
              7
            ],
            "result": [
              7
            ]
          },
          {
            "a": [
              3,
              8
            ],
            "b": [
              0,
              1,
              5,
              7
            ],
            "result": [
              0,
              5
            ]
          }
        ],
        "transformOrder": [
          "rotate-left",
          "overlay-with-center"
        ],
        "experimental": true,
        "oracleScope": {
          "rotations": [
            90,
            -90,
            180
          ],
          "operations": [
            "or",
            "and",
            "xor"
          ]
        },
        "oracleMatches": [
          {
            "rotation": 180,
            "operation": "and"
          }
        ],
        "generationAttempt": 0
      },
      "alternatives": [
        {
          "angle": 180,
          "operation": "and",
          "predicted": [
            0,
            5
          ],
          "choiceIds": [
            "b"
          ]
        },
        {
          "angle": 180,
          "operation": "and",
          "order": "重ね合わせ→結果を回転",
          "predicted": [],
          "choiceIds": [
            "a"
          ]
        }
      ],
      "aliasSeed": "v080-novel-risk-312-v090-same-conditions",
      "disposition": "新規REJECT・旧スナップショット保持・隔離解除なし"
    },
    {
      "id": "G-gen-3-C-j56ec1",
      "generatorVersion": "gen-3",
      "seed": "v080-novel-risk-340",
      "ruleId": "CMP-C-CCW-AND",
      "source": "v0.8.0",
      "category": "C",
      "reasons": [
        "既知マスを満たす候補が4択にない別の結果を予測します。例から規則を区別できません。"
      ],
      "parameters": {
        "group": "compound-c",
        "axis": "rows",
        "rotation": -90,
        "operation": "and",
        "mark": "triangle",
        "pairs": [
          {
            "a": [
              0,
              4,
              6
            ],
            "b": [
              1,
              4,
              7
            ],
            "result": [
              4
            ]
          },
          {
            "a": [
              0,
              1,
              2
            ],
            "b": [
              1,
              3,
              5,
              8
            ],
            "result": [
              3
            ]
          },
          {
            "a": [
              0,
              1,
              8
            ],
            "b": [
              1,
              6,
              8
            ],
            "result": [
              6
            ]
          }
        ],
        "transformOrder": [
          "rotate-left",
          "overlay-with-center"
        ],
        "experimental": true,
        "oracleScope": {
          "rotations": [
            90,
            -90,
            180
          ],
          "operations": [
            "or",
            "and",
            "xor"
          ]
        },
        "oracleMatches": [
          {
            "rotation": -90,
            "operation": "and"
          }
        ],
        "generationAttempt": 1
      },
      "alternatives": [
        {
          "angle": 270,
          "operation": "and",
          "predicted": [
            6
          ],
          "choiceIds": [
            "b"
          ]
        },
        {
          "angle": 270,
          "operation": "and",
          "order": "重ね合わせ→結果を回転",
          "predicted": [
            2,
            3
          ],
          "choiceIds": []
        }
      ],
      "aliasSeed": "v080-novel-risk-340-v090-same-conditions",
      "disposition": "新規REJECT・旧スナップショット保持・隔離解除なし"
    },
    {
      "id": "G-gen-3-C-1dxlms5",
      "generatorVersion": "gen-3",
      "seed": "v080-novel-risk-688",
      "ruleId": "CMP-C-HALF-AND",
      "source": "v0.8.0",
      "category": "C",
      "reasons": [
        "既知マスを満たす候補が4択にない別の結果を予測します。例から規則を区別できません。"
      ],
      "parameters": {
        "group": "compound-c",
        "axis": "rows",
        "rotation": 180,
        "operation": "and",
        "mark": "triangle",
        "pairs": [
          {
            "a": [
              1,
              2,
              5
            ],
            "b": [
              1,
              7
            ],
            "result": [
              7
            ]
          },
          {
            "a": [
              3,
              8
            ],
            "b": [
              1,
              3,
              5
            ],
            "result": [
              5
            ]
          },
          {
            "a": [
              1,
              3,
              5
            ],
            "b": [
              1,
              5,
              6
            ],
            "result": [
              5
            ]
          }
        ],
        "transformOrder": [
          "rotate-left",
          "overlay-with-center"
        ],
        "experimental": true,
        "oracleScope": {
          "rotations": [
            90,
            -90,
            180
          ],
          "operations": [
            "or",
            "and",
            "xor"
          ]
        },
        "oracleMatches": [
          {
            "rotation": 180,
            "operation": "and"
          }
        ],
        "generationAttempt": 0
      },
      "alternatives": [
        {
          "angle": 180,
          "operation": "and",
          "predicted": [
            5
          ],
          "choiceIds": [
            "b"
          ]
        },
        {
          "angle": 180,
          "operation": "and",
          "order": "重ね合わせ→結果を回転",
          "predicted": [
            3,
            7
          ],
          "choiceIds": []
        }
      ],
      "aliasSeed": "v080-novel-risk-688-v090-same-conditions",
      "disposition": "新規REJECT・旧スナップショット保持・隔離解除なし"
    },
    {
      "id": "G-gen-3-C-1k41qf4",
      "generatorVersion": "gen-3",
      "seed": "v080-novel-risk-841",
      "ruleId": "CMP-C-HALF-AND",
      "source": "v0.8.0",
      "category": "C",
      "reasons": [
        "既知マスを満たす候補が4択にない別の結果を予測します。例から規則を区別できません。"
      ],
      "parameters": {
        "group": "compound-c",
        "axis": "rows",
        "rotation": 180,
        "operation": "and",
        "mark": "triangle",
        "pairs": [
          {
            "a": [
              2,
              5,
              6
            ],
            "b": [
              3,
              5,
              7
            ],
            "result": [
              3
            ]
          },
          {
            "a": [
              1,
              2,
              4,
              7
            ],
            "b": [
              2,
              3,
              6
            ],
            "result": [
              6
            ]
          },
          {
            "a": [
              0,
              1,
              8
            ],
            "b": [
              1,
              5,
              6,
              8
            ],
            "result": [
              8
            ]
          }
        ],
        "transformOrder": [
          "rotate-left",
          "overlay-with-center"
        ],
        "experimental": true,
        "oracleScope": {
          "rotations": [
            90,
            -90,
            180
          ],
          "operations": [
            "or",
            "and",
            "xor"
          ]
        },
        "oracleMatches": [
          {
            "rotation": 180,
            "operation": "and"
          }
        ],
        "generationAttempt": 0
      },
      "alternatives": [
        {
          "angle": 180,
          "operation": "and",
          "predicted": [
            8
          ],
          "choiceIds": [
            "c"
          ]
        },
        {
          "angle": 180,
          "operation": "and",
          "order": "重ね合わせ→結果を回転",
          "predicted": [
            0,
            7
          ],
          "choiceIds": []
        }
      ],
      "aliasSeed": "v080-novel-risk-841-v090-same-conditions",
      "disposition": "新規REJECT・旧スナップショット保持・隔離解除なし"
    }
  ],
  "ai": [
    {
      "id": "Q08",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "alternate-rotate-mirror",
      "summary": "固定問題定義と既存64問の独立テストを照合。AI評価は人の承認を付与しません。",
      "evidence": [
        "１→２、３→４は時計回りに90°回転です。",
        "２→３、４→５は左右反転。２種類の変化が交互です。",
        "５→６は回転でした。次は左右反転です。"
      ],
      "concerns": [
        "十分な例があるか、他の自然な規則がないかは人による確認が必要。",
        "図形の視認性・解説の納得感・実機操作は未確認。"
      ]
    },
    {
      "id": "Q14",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "count-growing-difference",
      "summary": "固定問題定義と既存64問の独立テストを照合。AI評価は人の承認を付与しません。",
      "evidence": [
        "数は１、２、４、７、11。増えた数は＋１、＋２、＋３、＋４です。",
        "増える幅が１ずつ大きくなるので、次は＋５。11＋５で16です。"
      ],
      "concerns": [
        "十分な例があるか、他の自然な規則がないかは人による確認が必要。",
        "図形の視認性・解説の納得感・実機操作は未確認。"
      ]
    },
    {
      "id": "Q28",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "alternate-plus90-minus45",
      "summary": "固定問題定義と既存64問の独立テストを照合。AI評価は人の承認を付与しません。",
      "evidence": [
        "１→２、３→４は時計回り90°です。",
        "２→３、４→５は反時計回り45°。２つの回転が交互です。",
        "５→６は時計回りでした。次は反時計回り45°です。"
      ],
      "concerns": [
        "十分な例があるか、他の自然な規則がないかは人による確認が必要。",
        "図形の視認性・解説の納得感・実機操作は未確認。"
      ]
    },
    {
      "id": "Q30",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "move-plus-one-minus-two",
      "summary": "固定問題定義と既存64問の独立テストを照合。AI評価は人の承認を付与しません。",
      "evidence": [
        "右へ１マス、左へ２マス。この２つを繰り返します。",
        "最後は右へ１マス動いたところ。次は左へ２マスです。"
      ],
      "concerns": [
        "十分な例があるか、他の自然な規則がないかは人による確認が必要。",
        "図形の視認性・解説の納得感・実機操作は未確認。"
      ]
    },
    {
      "id": "Q31",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "count-plus-three-minus-one",
      "summary": "固定問題定義と既存64問の独立テストを照合。AI評価は人の承認を付与しません。",
      "evidence": [
        "２→５は＋３、５→４は−１。増える番と減る番が交互です。",
        "最後は９つ。次は１つ減らすので８つです。"
      ],
      "concerns": [
        "十分な例があるか、他の自然な規則がないかは人による確認が必要。",
        "図形の視認性・解説の納得感・実機操作は未確認。"
      ]
    },
    {
      "id": "Q32",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "count-plus-one-minus-two",
      "summary": "固定問題定義と既存64問の独立テストを照合。AI評価は人の承認を付与しません。",
      "evidence": [
        "９→10は＋１、10→８は−２。この２つの変化を繰り返します。",
        "最後は８つ。次は２つ減らすので６つです。"
      ],
      "concerns": [
        "十分な例があるか、他の自然な規則がないかは人による確認が必要。",
        "図形の視認性・解説の納得感・実機操作は未確認。"
      ]
    },
    {
      "id": "Q41",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "alternate-plus90-plus180",
      "summary": "固定問題定義と既存64問の独立テストを照合。AI評価は人の承認を付与しません。",
      "evidence": [
        "１→２は時計回り90°です。",
        "２→３は180°。この２つの角度を交互に繰り返します。",
        "次は180°の番。270°から180°進めると90°です。"
      ],
      "concerns": [
        "十分な例があるか、他の自然な規則がないかは人による確認が必要。",
        "図形の視認性・解説の納得感・実機操作は未確認。"
      ]
    },
    {
      "id": "Q42",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "alternate-plus135-minus90",
      "summary": "固定問題定義と既存64問の独立テストを照合。AI評価は人の承認を付与しません。",
      "evidence": [
        "１→２は時計回り135°です。",
        "２→３は反時計回り90°。２つの回転を交互に繰り返します。",
        "最後から左へ90°回すと、135°の向きになります。"
      ],
      "concerns": [
        "十分な例があるか、他の自然な規則がないかは人による確認が必要。",
        "図形の視認性・解説の納得感・実機操作は未確認。"
      ]
    },
    {
      "id": "Q43",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "alternate-rotate-mirror",
      "summary": "固定問題定義と既存64問の独立テストを照合。AI評価は人の承認を付与しません。",
      "evidence": [
        "１→２と３→４は反時計回り90°です。",
        "２→３と４→５は左右反転。最後も左右反転の番です。"
      ],
      "concerns": [
        "十分な例があるか、他の自然な規則がないかは人による確認が必要。",
        "図形の視認性・解説の納得感・実機操作は未確認。"
      ]
    },
    {
      "id": "Q46",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "rotation-cycle-three",
      "summary": "固定問題定義と既存64問の独立テストを照合。AI評価は人の承認を付与しません。",
      "evidence": [
        "0°・90°・180°の３つを繰り返します。",
        "次の３つも同じ並び。次は組の最初です。",
        "180°の次は0°に戻ります。"
      ],
      "concerns": [
        "十分な例があるか、他の自然な規則がないかは人による確認が必要。",
        "図形の視認性・解説の納得感・実機操作は未確認。"
      ]
    },
    {
      "id": "Q47",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "move-cycle-three",
      "summary": "固定問題定義と既存64問の独立テストを照合。AI評価は人の承認を付与しません。",
      "evidence": [
        "右１、右２、左１の３つの移動を繰り返します。",
        "４→５→６→７も同じ３つの動きです。",
        "最後は左１。次は右１マスです。"
      ],
      "concerns": [
        "十分な例があるか、他の自然な規則がないかは人による確認が必要。",
        "図形の視認性・解説の納得感・実機操作は未確認。"
      ]
    },
    {
      "id": "Q50",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "count-growing-decrease",
      "summary": "固定問題定義と既存64問の独立テストを照合。AI評価は人の承認を付与しません。",
      "evidence": [
        "減る幅は１、２、３、４と１ずつ増えます。",
        "次は５つ減るので、印は０個です。"
      ],
      "concerns": [
        "十分な例があるか、他の自然な規則がないかは人による確認が必要。",
        "図形の視認性・解説の納得感・実機操作は未確認。"
      ]
    },
    {
      "id": "Q57",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "rotate-before-union",
      "summary": "固定問題定義と既存64問の独立テストを照合。AI評価は人の承認を付与しません。",
      "evidence": [
        "先に、２番目の図だけを時計回り90°回します。",
        "どちらかにある印を残します。",
        "最後の行も同じ順です。先に、２番目の図だけを時計回り90°回します。",
        "最後の行も同じ順です。どちらかにある印を残します。",
        "見本の２行と同じ操作で、右下を埋めます。"
      ],
      "concerns": [
        "十分な例があるか、他の自然な規則がないかは人による確認が必要。",
        "図形の視認性・解説の納得感・実機操作は未確認。"
      ]
    },
    {
      "id": "Q58",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "union-filter-middle-row",
      "summary": "固定問題定義と既存64問の独立テストを照合。AI評価は人の承認を付与しません。",
      "evidence": [
        "どちらかにある印を残します。",
        "そのあと、中央の段にある印だけを残します。",
        "最後の行も同じ順です。どちらかにある印を残します。",
        "最後の行も同じ順です。そのあと、中央の段にある印だけを残します。",
        "見本の２行と同じ操作で、右下を埋めます。"
      ],
      "concerns": [
        "十分な例があるか、他の自然な規則がないかは人による確認が必要。",
        "図形の視認性・解説の納得感・実機操作は未確認。"
      ]
    },
    {
      "id": "Q62",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "union-then-shift",
      "summary": "固定問題定義と既存64問の独立テストを照合。AI評価は人の承認を付与しません。",
      "evidence": [
        "どちらかにある印を残します。",
        "そのあと、残った印を右へ１マス。端の次は左端です。",
        "最後の行も同じ順です。どちらかにある印を残します。",
        "最後の行も同じ順です。そのあと、残った印を右へ１マス。端の次は左端です。",
        "見本の２行と同じ操作で、右下を埋めます。"
      ],
      "concerns": [
        "十分な例があるか、他の自然な規則がないかは人による確認が必要。",
        "図形の視認性・解説の納得感・実機操作は未確認。"
      ]
    },
    {
      "id": "Q64",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "intersection-rotate-shift",
      "summary": "固定問題定義と既存64問の独立テストを照合。AI評価は人の承認を付与しません。",
      "evidence": [
        "すべてに共通する印だけを残します。",
        "重ねた結果を時計回り90°回します。",
        "そのあと、残った印を右へ１マス。端の次は左端です。",
        "最後の行も同じ順です。すべてに共通する印だけを残します。",
        "最後の行も同じ順です。重ねた結果を時計回り90°回します。",
        "最後の行も同じ順です。そのあと、残った印を右へ１マス。端の次は左端です。",
        "見本の２行と同じ操作で、右下を埋めます。"
      ],
      "concerns": [
        "十分な例があるか、他の自然な規則がないかは人による確認が必要。",
        "図形の視認性・解説の納得感・実機操作は未確認。"
      ]
    },
    {
      "id": "G-gen-3-C-ku8udp",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "CMP-C-CW-AND",
      "summary": "限定監査分類 NONE。回転の角度・演算・順序の候補を比較してください。",
      "evidence": [
        {
          "angle": 90,
          "operation": "and",
          "predicted": [
            0,
            6
          ],
          "choiceIds": [
            "b"
          ]
        }
      ],
      "concerns": [
        "限定した候補規則の範囲で代替候補なし。",
        "回転→演算と演算→回転を、上2行と空欄で比較。"
      ]
    },
    {
      "id": "G-gen-3-C-11g5tzf",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "CMP-C-CCW-OR",
      "summary": "限定監査分類 NONE。回転の角度・演算・順序の候補を比較してください。",
      "evidence": [
        {
          "angle": 270,
          "operation": "or",
          "predicted": [
            2,
            4,
            5,
            7
          ],
          "choiceIds": [
            "c"
          ]
        }
      ],
      "concerns": [
        "限定した候補規則の範囲で代替候補なし。",
        "回転→演算と演算→回転を、上2行と空欄で比較。"
      ]
    },
    {
      "id": "G-gen-3-C-14d9xgf",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "CMP-C-HALF-XOR",
      "summary": "限定監査分類 NONE。回転の角度・演算・順序の候補を比較してください。",
      "evidence": [
        {
          "angle": 180,
          "operation": "xor",
          "predicted": [
            0,
            1,
            2,
            4,
            6,
            8
          ],
          "choiceIds": [
            "d"
          ]
        }
      ],
      "concerns": [
        "限定した候補規則の範囲で代替候補なし。",
        "回転→演算と演算→回転を、上2行と空欄で比較。"
      ]
    },
    {
      "id": "G-gen-3-C-1t8h162",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "CMP-C-HALF-OR",
      "summary": "限定監査分類 NONE。回転の角度・演算・順序の候補を比較してください。",
      "evidence": [
        {
          "angle": 180,
          "operation": "or",
          "predicted": [
            1,
            2,
            7,
            8
          ],
          "choiceIds": [
            "c"
          ]
        }
      ],
      "concerns": [
        "限定した候補規則の範囲で代替候補なし。",
        "回転→演算と演算→回転を、上2行と空欄で比較。"
      ]
    },
    {
      "id": "G-gen-3-C-1rp01xy",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "CMP-C-CCW-XOR",
      "summary": "限定監査分類 NONE。回転の角度・演算・順序の候補を比較してください。",
      "evidence": [
        {
          "angle": 270,
          "operation": "xor",
          "predicted": [
            0,
            4,
            7
          ],
          "choiceIds": [
            "b"
          ]
        }
      ],
      "concerns": [
        "限定した候補規則の範囲で代替候補なし。",
        "回転→演算と演算→回転を、上2行と空欄で比較。"
      ]
    },
    {
      "id": "G-gen-3-C-i5g9ro",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "CMP-C-CCW-OR",
      "summary": "限定監査分類 NONE。回転の角度・演算・順序の候補を比較してください。",
      "evidence": [
        {
          "angle": 270,
          "operation": "or",
          "predicted": [
            2,
            3,
            4,
            5,
            7,
            8
          ],
          "choiceIds": [
            "d"
          ]
        }
      ],
      "concerns": [
        "限定した候補規則の範囲で代替候補なし。",
        "回転→演算と演算→回転を、上2行と空欄で比較。"
      ]
    },
    {
      "id": "G-gen-3-C-1kjkf88",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "CMP-C-CW-XOR",
      "summary": "限定監査分類 NONE。回転の角度・演算・順序の候補を比較してください。",
      "evidence": [
        {
          "angle": 90,
          "operation": "xor",
          "predicted": [
            0
          ],
          "choiceIds": [
            "b"
          ]
        }
      ],
      "concerns": [
        "限定した候補規則の範囲で代替候補なし。",
        "回転→演算と演算→回転を、上2行と空欄で比較。"
      ]
    },
    {
      "id": "G-gen-3-C-24dcuu",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "CMP-C-CW-XOR",
      "summary": "限定監査分類 NONE。回転の角度・演算・順序の候補を比較してください。",
      "evidence": [
        {
          "angle": 90,
          "operation": "xor",
          "predicted": [
            4,
            7
          ],
          "choiceIds": [
            "c"
          ]
        }
      ],
      "concerns": [
        "限定した候補規則の範囲で代替候補なし。",
        "回転→演算と演算→回転を、上2行と空欄で比較。"
      ]
    },
    {
      "id": "G-gen-3-C-9463fm",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "CMP-C-CW-OR",
      "summary": "限定監査分類 NONE。回転の角度・演算・順序の候補を比較してください。",
      "evidence": [
        {
          "angle": 90,
          "operation": "or",
          "predicted": [
            2,
            3,
            4,
            5,
            6,
            7,
            8
          ],
          "choiceIds": [
            "d"
          ]
        }
      ],
      "concerns": [
        "限定した候補規則の範囲で代替候補なし。",
        "回転→演算と演算→回転を、上2行と空欄で比較。"
      ]
    },
    {
      "id": "G-gen-3-C-1xl7ruy",
      "kind": "AIによる事前評価",
      "humanApproval": false,
      "ruleId": "CMP-C-CCW-OR",
      "summary": "限定監査分類 NONE。回転の角度・演算・順序の候補を比較してください。",
      "evidence": [
        {
          "angle": 270,
          "operation": "or",
          "predicted": [
            1,
            3,
            5,
            6,
            7
          ],
          "choiceIds": [
            "c"
          ]
        }
      ],
      "concerns": [
        "限定した候補規則の範囲で代替候補なし。",
        "回転→演算と演算→回転を、上2行と空欄で比較。"
      ]
    }
  ]
};
