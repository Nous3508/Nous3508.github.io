---
layout: knowledge
title: ROS 上位机协同
description: 把底层实时控制与上层规划、感知和任务系统连接起来。
permalink: /resources/electrical/ros-integration/
knowledge_section: electrical
doc_index: "电控组 · 4"
source_label: 从原有电控方向第五阶段整理
---

## 学习目标

能够设计 STM32/ESP32 与 ROS1/ROS2 之间的通信接口，使底层控制、状态反馈与上层任务形成清晰、稳定的闭环。

## 核心内容

- 串口、CAN、以太网和 Wi-Fi 通信方案。
- ROS2 节点、话题、服务、动作与状态机。
- 消息定义、通信频率、超时保护和异常恢复。
- 与视觉、导航、机械臂规划及其他模块协同。

## 配套课程

- [ROS 2 官方文档](https://docs.ros.org/en/rolling/index.html)
- [MoveIt 2 官方文档](https://moveit.picknik.ai/main/index.html)
- [ROS2 零基础入门](https://www.bilibili.com/video/BV1AudeB6Ebv/)
- [古月居 ROS 入门 21 讲](https://www.bilibili.com/video/BV1zt411G7Vn/)

## 阶段练习

先实现上位机发送目标值、下位机执行并回传状态，再补充心跳、超时停机和错误码。最后把接口接入一个真实传感器或执行器。
