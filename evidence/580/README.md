# Explorer life expectancy age selection (#580)

Tested commit: `ddc98868eebcf0823300c7acb63cd5a5bb9869b3`<br>
Route: `/explorer?c=SWE&c=USA&t=le&ct=yearly&df=2006&dt=2025&ag=30-39&ag=all&sb=0&pi=0&cyb=5`<br>
Viewport: 1280x720<br>
State: Before the fix, after switching from CMR to LE, removing 20–29 and selecting All. The picker still shows both 30–39 and All, and the graph still shows values for 30–39.<br>
[Before the fix on desktop](before-desktop.png)

Tested commit: `45a6177ac7d0beddfd09e68e1ec947b012d07067`<br>
Route: `/explorer?c=SWE&c=USA&t=le&ct=yearly&df=2006&dt=2025&sb=0&pi=0&cyb=5`<br>
Viewport: 1280x720<br>
State: After the same sequence, All is the sole selected age group. The chart and legend show one all-ages series each for Sweden (pink) and the United States (green).<br>
[After the fix on desktop](after-desktop.png)

Tested commit: `45a6177ac7d0beddfd09e68e1ec947b012d07067`<br>
Route: `/explorer?c=SWE&c=USA&t=le&ct=yearly&df=2006&dt=2025&sb=0&pi=0&cyb=5`<br>
Viewport: 393x727<br>
State: The same sequence on Mobile Chrome leaves only All selected and renders both countries in distinct colors.<br>
[After the fix on mobile](after-mobile.png)

Tested commit: `45a6177ac7d0beddfd09e68e1ec947b012d07067`<br>
Route: `/explorer?c=SWE&c=USA&t=le&ct=yearly&df=2001&dt=2025&ss=2001&bf=2001&bt=2014&bm=exp&pi=0&cyb=5`<br>
Viewport: 1280x720<br>
State: Opening the exact URL from #580 while signed out renders the all-ages chart for Sweden and the United States.<br>
[Direct link on desktop](direct-link-desktop.png)
