// 由 sync_project.py 自动生成；不要手改。
window.NAV_DATA = {
  "projectName": "形影随拍后台 · Ant Design 原型查看器",
  "lastSyncAt": "2026-11-20 10:44:50",
  "tree": [
    {
      "id": "xiaomifeng-2-2--operations",
      "title": "平台空间-运维中心",
      "order": 1,
      "children": [
        {
          "id": "xiaomifeng-2-2--dashboard",
          "title": "运维工作台",
          "order": 1,
          "templateType": "screen",
          "routeHash": "#/ops/dashboard",
          "ready": {
            "selector": ".app-content"
          },
          "htmlPath": ".published/xiaomifeng-2-2/pages/dashboard.html",
          "mdPath": ".published/xiaomifeng-2-2/desc/运维工作台PRD-20261109.md",
          "children": []
        },
        {
          "id": "xiaomifeng-2-2--ops-alerts",
          "title": "告警中心",
          "order": 2,
          "children": [
            {
              "id": "xiaomifeng-2-2--alerts",
              "title": "告警列表",
              "order": 1,
              "templateType": "screen",
              "routeHash": "#/ops/alerts",
              "ready": {
                "selector": ".app-content"
              },
              "htmlPath": ".published/xiaomifeng-2-2/pages/alerts.html",
              "mdPath": ".published/xiaomifeng-2-2/desc/告警列表页PRD-20261102.md",
              "children": []
            },
            {
              "id": "xiaomifeng-2-2--alert-detail",
              "title": "告警详情",
              "order": 2,
              "templateType": "drawer",
              "routeHash": "#/ops/alerts?view=detail",
              "ready": {
                "selector": ".ant-drawer-section"
              },
              "htmlPath": ".published/xiaomifeng-2-2/pages/alert-detail.html",
              "mdPath": ".published/xiaomifeng-2-2/desc/告警详情PRD-20261102.md",
              "children": []
            },
            {
              "id": "xiaomifeng-2-2--alert-complete",
              "title": "完成处置弹窗",
              "order": 3,
              "templateType": "screen",
              "routeHash": "#/ops/alerts?view=complete",
              "ready": {
                "selector": ".ant-modal"
              },
              "htmlPath": ".published/xiaomifeng-2-2/pages/alert-complete.html",
              "mdPath": ".published/xiaomifeng-2-2/desc/完成处置弹窗PRD-20261102.md",
              "children": []
            }
          ]
        },
        {
          "id": "xiaomifeng-2-2--ops-schedule",
          "title": "值班排班",
          "order": 3,
          "children": [
            {
              "id": "xiaomifeng-2-2--schedule",
              "title": "值班排班日历",
              "order": 1,
              "templateType": "screen",
              "routeHash": "#/ops/schedule",
              "ready": {
                "selector": ".app-content"
              },
              "htmlPath": ".published/xiaomifeng-2-2/pages/schedule.html",
              "mdPath": ".published/xiaomifeng-2-2/desc/值班排班日历PRD-20261103.md",
              "children": []
            },
            {
              "id": "xiaomifeng-2-2--schedule-people",
              "title": "运维人员",
              "order": 2,
              "templateType": "screen",
              "routeHash": "#/ops/schedule?view=people",
              "ready": {
                "selector": ".ant-modal"
              },
              "htmlPath": ".published/xiaomifeng-2-2/pages/schedule-people.html",
              "mdPath": ".published/xiaomifeng-2-2/desc/运维人员PRD-20261103.md",
              "children": []
            },
            {
              "id": "xiaomifeng-2-2--schedule-shifts",
              "title": "班次设置",
              "order": 3,
              "templateType": "screen",
              "routeHash": "#/ops/schedule?view=shifts",
              "ready": {
                "selector": ".ant-modal"
              },
              "htmlPath": ".published/xiaomifeng-2-2/pages/schedule-shifts.html",
              "mdPath": ".published/xiaomifeng-2-2/desc/班次设置PRD-20261103.md",
              "children": []
            },
            {
              "id": "xiaomifeng-2-2--schedule-batch",
              "title": "批量排班",
              "order": 4,
              "templateType": "drawer",
              "routeHash": "#/ops/schedule?view=batch",
              "ready": {
                "selector": ".ant-drawer-section"
              },
              "htmlPath": ".published/xiaomifeng-2-2/pages/schedule-batch.html",
              "mdPath": ".published/xiaomifeng-2-2/desc/批量排班PRD-20261103.md",
              "children": []
            },
            {
              "id": "xiaomifeng-2-2--schedule-day",
              "title": "单日安排值班",
              "order": 5,
              "templateType": "screen",
              "routeHash": "#/ops/schedule?view=day",
              "ready": {
                "selector": ".ant-modal"
              },
              "htmlPath": ".published/xiaomifeng-2-2/pages/schedule-day.html",
              "mdPath": ".published/xiaomifeng-2-2/desc/单日安排值班PRD-20261103.md",
              "children": []
            }
          ]
        },
        {
          "id": "xiaomifeng-2-2--ops-solutions",
          "title": "处置方案库",
          "order": 4,
          "children": [
            {
              "id": "xiaomifeng-2-2--solutions",
              "title": "方案库列表",
              "order": 1,
              "templateType": "screen",
              "routeHash": "#/ops/solutions",
              "ready": {
                "selector": ".app-content"
              },
              "htmlPath": ".published/xiaomifeng-2-2/pages/solutions.html",
              "mdPath": ".published/xiaomifeng-2-2/desc/方案库列表PRD-20261103.md",
              "children": []
            },
            {
              "id": "xiaomifeng-2-2--solution-create",
              "title": "新建方案",
              "order": 2,
              "templateType": "drawer",
              "routeHash": "#/ops/solutions?view=create",
              "ready": {
                "selector": ".ant-drawer-section"
              },
              "htmlPath": ".published/xiaomifeng-2-2/pages/solution-create.html",
              "mdPath": ".published/xiaomifeng-2-2/desc/新建方案PRD-20261103.md",
              "children": []
            },
            {
              "id": "xiaomifeng-2-2--solution-detail",
              "title": "方案详情",
              "order": 3,
              "templateType": "drawer",
              "routeHash": "#/ops/solutions?view=detail",
              "ready": {
                "selector": ".ant-drawer-section"
              },
              "htmlPath": ".published/xiaomifeng-2-2/pages/solution-detail.html",
              "mdPath": ".published/xiaomifeng-2-2/desc/方案详情PRD-20261103.md",
              "children": []
            },
            {
              "id": "xiaomifeng-2-2--solution-assets",
              "title": "附件管理",
              "order": 4,
              "templateType": "drawer",
              "routeHash": "#/ops/solutions?view=assets",
              "ready": {
                "selector": ".ant-drawer-section"
              },
              "htmlPath": ".published/xiaomifeng-2-2/pages/solution-assets.html",
              "mdPath": ".published/xiaomifeng-2-2/desc/附件管理PRD-20261103.md",
              "children": []
            },
            {
              "id": "xiaomifeng-2-2--solution-import",
              "title": "批量上传方案",
              "order": 5,
              "templateType": "screen",
              "routeHash": "#/ops/solutions?view=import",
              "ready": {
                "selector": ".ant-modal"
              },
              "htmlPath": ".published/xiaomifeng-2-2/pages/solution-import.html",
              "mdPath": ".published/xiaomifeng-2-2/desc/批量上传方案PRD-20261103.md",
              "children": []
            }
          ]
        }
      ]
    },
    {
      "id": "xiaomifeng-2-2--business",
      "title": "运营中心",
      "order": 2,
      "children": [
        {
          "id": "xiaomifeng-2-2--business-themes",
          "title": "主题管理",
          "order": 1,
          "children": [
            {
              "id": "xiaomifeng-2-2--theme-create",
              "title": "创建套票主题",
              "order": 1,
              "templateType": "drawer",
              "routeHash": "#/business/themes?view=create",
              "ready": {
                "selector": ".ant-drawer-section"
              },
              "htmlPath": ".published/xiaomifeng-2-2/pages/theme-create.html",
              "mdPath": ".published/xiaomifeng-2-2/desc/创建套票主题PRD-20261103.md",
              "children": []
            },
            {
              "id": "xiaomifeng-2-2--orders",
              "title": "套票订单列表与详情",
              "order": 2,
              "templateType": "screen",
              "routeHash": "#/order-management/list",
              "ready": {
                "selector": ".app-content"
              },
              "htmlPath": ".published/xiaomifeng-2-2/pages/orders.html",
              "mdPath": ".published/xiaomifeng-2-2/desc/套票订单列表与详情PRD-20261103.md",
              "children": []
            }
          ]
        }
      ]
    },
    {
      "id": "xiaomifeng-2-2--user-mini",
      "title": "用户端小程序",
      "order": 3,
      "children": [
        {
          "id": "xiaomifeng-2-2--ticket-mini",
          "title": "小程序景区详情",
          "order": 20,
          "templateType": "screen",
          "routeHash": "#/ticket-mini?view=scenic-readonly",
          "ready": {
            "selector": ".scenic-screen"
          },
          "htmlPath": ".published/xiaomifeng-2-2/pages/ticket-mini.html",
          "mdPath": ".published/xiaomifeng-2-2/desc/小程序景区详情PRD-20261104.md",
          "children": []
        },
        {
          "id": "xiaomifeng-2-2--ticket-suite-detail",
          "title": "小程序套票主题详情",
          "order": 21,
          "templateType": "screen",
          "routeHash": "#/ticket-mini?view=suite-readonly",
          "ready": {
            "selector": ".suite-detail-screen"
          },
          "htmlPath": ".published/xiaomifeng-2-2/pages/ticket-suite-detail.html",
          "mdPath": ".published/xiaomifeng-2-2/desc/小程序套票主题详情PRD-20261104.md",
          "children": []
        },
        {
          "id": "xiaomifeng-2-2--mini-orders",
          "title": "小程序套票订单列表",
          "order": 24,
          "templateType": "screen",
          "routeHash": "#/mini-orders",
          "ready": {
            "selector": ".mol-screen"
          },
          "htmlPath": ".published/xiaomifeng-2-2/pages/mini-orders.html",
          "mdPath": ".published/xiaomifeng-2-2/desc/小程序套票订单列表PRD-20261104.md",
          "children": []
        },
        {
          "id": "xiaomifeng-2-2--mini-order-detail-group",
          "title": "小程序套票订单详情",
          "order": 25,
          "children": [
            {
              "id": "xiaomifeng-2-2--mini-order-waiting",
              "title": "待使用",
              "order": 1,
              "templateType": "screen",
              "routeHash": "#/mini-orders?view=review-waiting",
              "ready": {
                "selector": ".mol-package-detail"
              },
              "htmlPath": ".published/xiaomifeng-2-2/pages/mini-order-waiting.html",
              "mdPath": ".published/xiaomifeng-2-2/desc/小程序套票订单详情（待使用）PRD-20261110.md",
              "children": []
            },
            {
              "id": "xiaomifeng-2-2--mini-order-partial",
              "title": "部分完成",
              "order": 2,
              "templateType": "screen",
              "routeHash": "#/mini-orders?view=review-partial",
              "ready": {
                "selector": ".mol-package-detail"
              },
              "htmlPath": ".published/xiaomifeng-2-2/pages/mini-order-partial.html",
              "mdPath": ".published/xiaomifeng-2-2/desc/小程序套票订单详情（部分完成）PRD-20261110.md",
              "children": []
            },
            {
              "id": "xiaomifeng-2-2--mini-order-shoot-failed",
              "title": "部分拍摄失败",
              "order": 3,
              "templateType": "screen",
              "routeHash": "#/mini-orders?view=review-shoot-failed",
              "ready": {
                "selector": ".mol-package-detail"
              },
              "htmlPath": ".published/xiaomifeng-2-2/pages/mini-order-shoot-failed.html",
              "mdPath": ".published/xiaomifeng-2-2/desc/小程序套票订单详情（部分拍摄失败）PRD-20261110.md",
              "children": []
            },
            {
              "id": "xiaomifeng-2-2--mini-order-combined-failed",
              "title": "总成片剪辑失败",
              "order": 4,
              "templateType": "screen",
              "routeHash": "#/mini-orders?view=review-combined-failed",
              "ready": {
                "selector": ".mol-package-detail"
              },
              "htmlPath": ".published/xiaomifeng-2-2/pages/mini-order-combined-failed.html",
              "mdPath": ".published/xiaomifeng-2-2/desc/小程序套票订单详情（总成片剪辑失败）PRD-20261110.md",
              "children": []
            },
            {
              "id": "xiaomifeng-2-2--mini-order-completed",
              "title": "已完成",
              "order": 5,
              "templateType": "screen",
              "routeHash": "#/mini-orders?view=review-completed",
              "ready": {
                "selector": ".mol-package-detail"
              },
              "htmlPath": ".published/xiaomifeng-2-2/pages/mini-order-completed.html",
              "mdPath": ".published/xiaomifeng-2-2/desc/小程序套票订单详情（已完成）PRD-20261110.md",
              "children": []
            },
            {
              "id": "xiaomifeng-2-2--mini-order-refund",
              "title": "退款中 / 已退款",
              "order": 6,
              "templateType": "screen",
              "routeHash": "#/mini-orders?view=review-refund",
              "ready": {
                "selector": ".mol-package-detail"
              },
              "htmlPath": ".published/xiaomifeng-2-2/pages/mini-order-refund.html",
              "mdPath": ".published/xiaomifeng-2-2/desc/小程序套票订单详情（退款中与已退款）PRD-20261110.md",
              "children": []
            }
          ]
        },
        {
          "id": "xiaomifeng-2-2--mini-work",
          "title": "小程序套票成片",
          "order": 26,
          "templateType": "screen",
          "routeHash": "#/mini-orders?view=work",
          "ready": {
            "selector": ".mol-screen"
          },
          "htmlPath": ".published/xiaomifeng-2-2/pages/mini-work.html",
          "mdPath": ".published/xiaomifeng-2-2/desc/小程序套票成片PRD-20261104.md",
          "children": []
        },
        {
          "id": "xiaomifeng-2-2--nfc-entry",
          "title": "NFC碰一碰入口与状态分流",
          "order": 27,
          "templateType": "screen",
          "routeHash": "#/nfc-collection",
          "ready": {
            "selector": ".nfc-entry-prototype"
          },
          "htmlPath": ".published/xiaomifeng-2-2/pages/nfc-entry.html",
          "mdPath": ".published/xiaomifeng-2-2/desc/NFC碰一碰入口与状态分流PRD-20261110.md",
          "children": []
        }
      ]
    }
  ]
};
