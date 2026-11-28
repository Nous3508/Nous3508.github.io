---
title: "机械臂运控组学习路径"
published: 2026-11-28
description: "对应原来的具身智能学习路径，整理 ROS2、MoveIt、机器人与具身智能学习资料"
tags: [具身智能, 学习路径]
category: "具身智能"
series: "机械臂运控组"
seriesOrder: 1
---
对应原来的具身智能学习路径。面向实战的工程路线图：基础学习 → 工程实践 → 理论深化 → 工程落地。

| 项目 | 内容 |
| --- | --- |
| **方向定位** | 机器人学 + ROS2 + MoveIt + 具身智能 |
| **核心工具** | ROS2 · MoveIt!2 · RViz · Gazebo · LeRobot |
| **最终目标** | 让机器人具备可规划、可学习、可落地的智能能力 |

## 阶段一 · 理论与编程基础

### 先掌握机器人学的数学语言和实现工具

目标：理解机器人位姿、运动关系与基础编程实现，为后续系统开发打地基。

- 机器人学基础概念
- 运动学 / 动力学基础
- C++17 编程基础
- MATLAB / 数值计算工具
- 坐标变换、旋转矩阵、四元数

学习资料

- [B站视频：工业机器人技术基础](https://www.bilibili.com/video/BV1C7411K7HP/)
- [B站视频：Robotics 机器人学合集](https://www.bilibili.com/video/BV1gL4y177s4/)
- [官方文档：ROS2 Docs](https://docs.ros.org/en/rolling/index.html)

## 阶段二 · ROS2 + MoveIt!2 架构

### 搭建机器人操作系统与规划大脑

目标：能让机械臂在仿真或实物中稳健地“动起来”，建立标准化通信与规划框架。

- ROS2 节点、话题、服务、动作通信
- URDF / Xacro 模型描述
- TF2 坐标变换与状态广播
- MoveIt!2 轨迹规划、碰撞检测、轨迹平滑
- 传感器集成与分布式通信

学习资料

- [B站视频：ROS2 零基础入门](https://www.bilibili.com/video/BV1AudeB6Ebv/)
- [B站视频：古月居 ROS 入门21讲](https://www.bilibili.com/video/BV1zt411G7Vn/)
- [官方文档：MoveIt 2 Docs](https://moveit.picknik.ai/main/index.html)
- [官方文档：MoveIt Tutorials](https://moveit.github.io/moveit_tutorials/)

## 阶段三 · 实践反哺理论

### 带着问题回头补理论

目标：遇到逆运动学不收敛、动作变形或轨迹异常时，能追溯到数学与控制层面解决问题。

- 逆运动学收敛与奇异性分析
- 雅可比矩阵与速度映射
- 动力学补偿与控制问题排查
- 轨迹规划失败原因定位
- 仿真环境中的调试与验证

学习资料

- [B站视频：ROS 快速入门教程](https://www.bilibili.com/video/BV1BP4y1o7pw/)
- [官方文档：URDF / robot_state_publisher](https://docs.ros.org/en/humble/Tutorials/Intermediate/URDF/Using-URDF-with-robot-state-publisher.html)
- [B站视频：ABB 机器人官方入门到精通](https://www.bilibili.com/video/BV1rC4y1H7AU/)

## 阶段四 · 具身智能工程落地

### 从规则系统走向数据驱动与自主学习

目标：在真实项目中完成“规则控制 + 数据学习”的工程闭环。

- LeRobot、Isaac Sim 等具身智能工具链
- 模仿学习（IL）与强化学习（RL）基础
- 仿真到现实（Sim2Real）思路
- 感知、规划、执行的一体化系统
- 广东省农科院等项目需求导向的工程落地

学习资料

- [官方/社区：ROS Embodied AI Community](https://github.com/ros-wg-embodied-ai)
- [官方：Universal Robots ROS Tutorials](https://docs.universal-robots.com/Universal_Robots_ROS_Documentation/doc/ur_tutorials/tutorial_index.html)
- [B站视频：12步搭建智能机器人](https://www.bilibili.com/video/BV1FDSqYMEJY/)
