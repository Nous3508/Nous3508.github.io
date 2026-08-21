---
layout: knowledge
title: 具身智能工程落地
description: 将感知、规划、执行和数据学习组合成可验证的机器人系统。
permalink: /resources/embodied-ai/deployment/
knowledge_section: embodied-ai
doc_index: "机械臂运控组 · 4"
source_label: 从原有具身智能方向第四阶段整理
---

## 学习目标

理解规则控制与数据驱动方法各自解决的问题，建立从数据采集、训练、评估到真实机器人执行的完整工程认识。

## 核心内容

- LeRobot、Isaac Sim 等具身智能工具链。
- 模仿学习与强化学习的基本概念和适用边界。
- 仿真到现实中的视觉、动力学、时延和噪声差异。
- 感知、规划、执行、安全保护和数据记录的一体化设计。

## 配套资料

- [ROS Embodied AI Community](https://github.com/ros-wg-embodied-ai)
- [Universal Robots ROS Tutorials](https://docs.universal-robots.com/Universal_Robots_ROS_Documentation/doc/ur_tutorials/tutorial_index.html)
- [12 步搭建智能机器人](https://www.bilibili.com/video/BV1FDSqYMEJY/)

## 工程检查

先建立可重复的规则控制基线，再引入学习模型；统一记录输入、动作、成功标准和失败类型。部署到实物前应具备限位、急停、速度限制和异常恢复策略。
