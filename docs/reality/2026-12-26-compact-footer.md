# Compact homepage landscape

The homepage stylesheet reduces the space around the closing invitation and between the footer link grid and copyright. The original image keeps its aspect ratio. The closing section clips the lower foreground. The overlay stays dark behind the links.

At 1440px the section went from 919px to 608px. At 390px it went from 1003px to 971px. The phone layout keeps the link rows and touch targets intact and shows the upper 69% of the image.

[Compare the Chromium renders](../design/render/compact-footer/index.html). Keyboard activation at 1366px and an emulated tap at 375px both opened the existing signup destination. The browser intercepted the requests before they reached the service. No physical device or registration was tested.
