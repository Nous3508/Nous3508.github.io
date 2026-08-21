---
layout: knowledge
title: STM32 嵌入式开发
description: 掌握现代单片机常用外设、开发框架和基础驱动能力。
permalink: /resources/electrical/stm32/
knowledge_section: electrical
doc_index: "电控组 · 2"
source_label: 从原有电控方向第三阶段整理
---

## 学习目标

熟悉 STM32 标准库或 HAL 库开发方式，能够完成常用外设配置、传感器读取与执行器控制，并具备基本调试能力。

## 核心内容

- GPIO、EXTI、TIM、USART、ADC 与 PWM。
- I²C、SPI、CAN 等常用总线与通信协议。
- 标准库更利于理解底层；HAL + CubeMX 更适合快速搭建工程。
- 学会使用断点、串口日志和逻辑分析方法定位问题。

## 配套课程

- [STM32 入门教程（江协科技）](https://www.bilibili.com/video/BV1GztDe4En7/)
- [STM32 HAL 库开发](https://www.bilibili.com/video/BV1vt4y1k7DV)
- [ST STM32 Education 官方学习资料](https://www.st.com/content/st_com/en/support/learning/stm32-education.html)

## 阶段练习

完成按键中断、PWM 调速、ADC 采样、串口通信和一个 I²C/SPI 传感器驱动，最后把它们组合成可持续运行的小系统。
