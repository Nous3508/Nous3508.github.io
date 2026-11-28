---
title: FEETECH 六轴机械臂控制固件
published: 2026-04-14
image: "/assets/images/projects/feetech-6axis.svg"
description: 基于 STM32H723VGT6 的六轴机械臂底层固件，通过 USART10 驱动 FEETECH STS3215 总线舵机，含舵机搜索、状态读取与多层协议封装。
tags: [STM32, 机械臂, 固件]
status: 维护中
order: 10
link:
  - label: GitHub
    icon: fa7-brands:github
    value: https://github.com/Nous3508/Nous_dm-mc02_FEETECH_6-axis_robotic_arm
---

## 项目简介

基于 **STM32H723VGT6** 的 **FEETECH 六轴机械臂**控制固件工程，通过串口总线驱动 **FEETECH STS3215** 串行舵机，实现各关节运动控制、舵机搜索和基础调试。

- 通过 **USART10** 与舵机总线通信
- 支持 FEETECH STS3215 串行舵机协议
- 通过 **UART7** 输出调试信息到串口助手
- 上电后可执行舵机搜索、通信测试与状态调试
- 面向 6 自由度机械臂的基础控制与联调

## 硬件平台

| 项 | 型号 |
| --- | --- |
| 主控芯片 | STM32H723VGT6 |
| 舵机 | FEETECH STS3215 |
| 开发工具 | Keil MDK / VS Code |
| 下载调试器 | ST-Link |
| 固件库 | STM32Cube HAL |

## 接线要点

- 舵机总线：**PE3 (USART10_TX) → 舵机 RX**，**PE2 (USART10_RX) ← 舵机 TX**
- 调试串口：**PE8 (UART7_TX) → USB 转串口 RX**
- 主控与舵机必须**共地**；舵机使用独立稳定供电，不直接从 MCU 取电

## 代码分层

STS3215 相关代码分四层，都在 `Device/STS3215/` 下：

| 层 | 文件 | 职责 |
| --- | --- | --- |
| 通信层 | `STS3215_comm.c/h` | 字节级收发，把 HAL 串口封装成协议接口 |
| 协议与控制层 | `STS3215_control.c/h` | 位置、速度、加速度、模式切换转成协议命令 |
| 状态层 | `STS3215_status.c/h` | 读取位置、速度、负载、电压、温度、电流 |
| 寄存器定义 | 两个头文件 | 舵机内部寄存器地址表 |

这一层设计的好处：上层写「目标位置」，不必关心字节序与总线时序；调试时又可单独读状态层确认舵机是否真的执行了指令。

## 通信配置

- 舵机总线：USART10，115200，8N1
- 调试串口：UART7
- 输出：串口日志 + 舵机状态信息

## 可以扩展的方向

关节角度控制、多舵机同步运动、动作编排、回零与姿态控制。

> 本文根据仓库 README 整理，工程细节以仓库为准。