# 实现资源

先确定场景、交互和视觉方向，再选择代码。现有资源保留在原路径：

- [组件与行为说明](../library/components.md)、[API及移植](../library/components/README.md)、[组件样例](../library/index.html#components)。
- [页面骨架](../library/index.html#templates)、[样式变量](../library/tokens.css)。

分类：通用基础组件／有适用条件的场景组件／客户专属实现。已有7个独立Vue组件为候选实现，并非所有项目的默认依赖；HTML可以独立实现同一交互。来源中包含奥拼的实现不代表其样式定稿，本轮不继续提取其视觉参数。

复用前核对行为契约、目标设备、长内容、可访问性、保存及权限接口。无法适配时选择其他实现，避免需求迁就组件。不要为“统一”引入整套源项目全局CSS。
