# Canada’s 2024/25 life expectancy

[Source and calculation evidence](calculation.md)

At 1440×900, the Explorer canvas measured 972 pixels wide and filled its 972-pixel panel both before and after the correction. The settings column occupied the space to the right. The reported narrow strip did not reproduce. At 393×727, the corrected canvas filled its 361-pixel panel. All 19 plotted Sweden values matched between the baseline and corrected captures.

Tested commit: `b93bb414fd59a774322e1d5c149e770b719e6d02`<br>
Route: `/explorer?c=SWE&c=CAN&t=le&df=2006/07&dt=2024/25&sb=0&pi=0&cyb=5`<br>
Viewport: 1440x900<br>
State: Direct link before the correction. Canada ends at 93.1 and Sweden ends at 85.4. The chart fills its panel.<br>
[Explorer before correction](before-desktop.png)

Tested commit: `9c8c39b83fe234e8c9599c572a3f75fbbc37ff5f`<br>
Route: `/explorer?c=SWE&c=CAN&t=le&df=2006/07&dt=2024/25&sb=0&pi=0&cyb=5`<br>
Viewport: 1440x900<br>
State: Same direct link after correction. Canada goes from 82.0 to 81.6 and Sweden ends at 85.4. The source change warning is visible beneath the chart.<br>
[Explorer after correction on desktop](after-desktop.png)

Tested commit: `9c8c39b83fe234e8c9599c572a3f75fbbc37ff5f`<br>
Route: `/explorer?c=SWE&c=CAN&t=le&df=2006/07&dt=2024/25&sb=0&pi=0&cyb=5`<br>
Viewport: 393x727<br>
State: Corrected direct link on an emulated Pixel 5. Both series and the source warning render in the stacked mobile layout.<br>
[Explorer after correction on mobile](after-mobile.png)

Tested commit: `9c8c39b83fe234e8c9599c572a3f75fbbc37ff5f`<br>
Route: `/chart.png?c=SWE&c=CAN&t=le&ct=fluseason&df=2006/07&dt=2024/25&sb=0&pi=0&cyb=5&nocache=1`<br>
Viewport: 1440x900<br>
State: Fresh server-rendered chart image with both Oct–Sep series and Canada’s corrected endpoint.<br>
[Server-rendered chart](after-chart-png.png)

Tested commit: `9c8c39b83fe234e8c9599c572a3f75fbbc37ff5f`<br>
Route: `/ranking?m=le&p=fluseason&j=na&e=0&df=2023/24&dt=2024/25`<br>
Viewport: 1440x900<br>
State: North America’s Oct–Sep life expectancy ranking shows 82.0 and 81.6 for Canada.<br>
[Ranking after correction](after-ranking.png)
