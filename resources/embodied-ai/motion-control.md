---
layout: knowledge
title: 运动控制理论与仿真
description: 用运动学、雅可比与控制基础解释和解决轨迹异常。
permalink: /resources/embodied-ai/motion-control/
knowledge_section: embodied-ai
doc_index: "机械臂运控组 · 3"
source_label: 从原有具身智能方向第三阶段整理
---

## 学习目标

面对逆解不收敛、奇异位形、轨迹跳变或动作变形时，能够从模型、规划和控制层逐层定位原因。

## 核心内容

- 正逆运动学、数值逆解和解的连续性。
- 雅可比矩阵、速度映射、奇异性与可操作度。
- 轨迹插值、速度与加速度约束、轨迹平滑。
- 动力学补偿、反馈控制与仿真结果验证。

## 配套课程与资料

- [ROS 快速入门教程](https://www.bilibili.com/video/BV1BP4y1o7pw/)
- [URDF 与 robot_state_publisher 官方教程](https://docs.ros.org/en/humble/Tutorials/Intermediate/URDF/Using-URDF-with-robot-state-publisher.html)
- [ABB 机器人入门到精通](https://www.bilibili.com/video/BV1rC4y1H7AU/)

## 阶段练习

选择一个可复现的轨迹失败或奇异位形，在仿真中记录关节角、末端误差和速度变化，逐项验证模型、限制条件与求解器参数。
