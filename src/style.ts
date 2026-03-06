import { css } from 'lit';

export const styles = css`
  :host {
    --mdc-icon-size: 24px;
    --clickable-cursor: pointer;
    --individualone-color: #d0cc5b;
    --individualtwo-color: #964cb5;
    --non-fossil-color: var(--energy-non-fossil-color, #0f9d58);
    --icon-non-fossil-color: var(--non-fossil-color, #0f9d58);
    --icon-solar-color: var(--energy-solar-color, #ff9800);
    --icon-individualone-color: var(--individualone-color, #d0cc5b);
    --icon-individualtwo-color: var(--individualtwo-color, #964cb5);
    --icon-grid-color: var(--energy-grid-consumption-color, #488fc2);
    --icon-battery-color: var(--energy-battery-in-color, #f06292);
    --icon-home-color: var(--energy-grid-consumption-color, #488fc2);
    --text-solar-color: var(--primary-text-color);
    --text-non-fossil-color: var(--primary-text-color);
    --text-individualone-color: var(--primary-text-color);
    --text-individualtwo-color: var(--primary-text-color);
    --text-home-color: var(--primary-text-color);
    --secondary-text-individualone-color: var(--primary-text-color);
    --secondary-text-individualtwo-color: var(--primary-text-color);
    --text-battery-state-of-charge-color: var(--primary-text-color);
    --circle-grid-color: var(--energy-grid-consumption-color, #488fc2);
    --circle-battery-color: var(--energy-battery-in-color, #f06292);
    --secondary-text-solar-color: var(--primary-text-color);
    --secondary-text-grid-color: var(--primary-text-color);
    --secondary-text-home-color: var(--primary-text-color);
    --secondary-text-non-fossil-color: var(--primary-text-color);
    --circle-grid-main-color: var(--energy-grid-consumption-color, #488fc2);
    --icon-grid-main-color: var(--energy-grid-consumption-color, #488fc2);
    --secondary-text-grid-main-color: var(--primary-text-color);
    --intermediate-0-color: #4db6ac;
    --icon-intermediate-0-color: var(--intermediate-0-color, #4db6ac);
    --text-intermediate-0-color: var(--primary-text-color);
    --secondary-text-intermediate-0-color: var(--primary-text-color);
    --intermediate-1-color: #7986cb;
    --icon-intermediate-1-color: var(--intermediate-1-color, #7986cb);
    --text-intermediate-1-color: var(--primary-text-color);
    --secondary-text-intermediate-1-color: var(--primary-text-color);
  }
  :root {
  }
  .card-content {
    position: relative;
    margin: 0 auto;
  }

  .card-content,
  .row {
    max-width: var(--row-max-width, 470px);
  }
  .row {
    display: flex;
    justify-content: space-between;
    max-width: var(--row-max-width, 470px);
    margin: 0 auto;
  }
  .circle-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    z-index: 2;
    flex-shrink: 0;
  }
  .circle-container.solar {
    margin: 0 4px;
    height: 130px;
  }
  .circle-container.individual2 {
    margin-left: 4px;
    height: 130px;
  }
  .circle-container.individual1 {
    margin-left: 4px;
    height: 130px;
  }
  .circle-container.individual1.bottom {
    position: relative;
    top: -20px;
    margin-bottom: -20px;
  }
  .circle-container.battery {
    height: 110px;
    justify-content: flex-end;
  }
  .spacer {
    width: 84px;
    flex-shrink: 0;
  }
  .circle {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    box-sizing: border-box;
    border: 2px solid;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    font-size: 12px;
    line-height: 12px;
    position: relative;
    text-decoration: none;
    color: var(--primary-text-color);
    background-color: var(--card-background-color); /* hide overflowing lines behind background */
  }
  .circle-container .circle {
    cursor: var(--clickable-cursor);
  }
  #battery-grid {
    stroke: var(--energy-grid-return-color);
  }
  ha-icon {
    padding-bottom: 2px;
  }
  ha-icon.small {
    --mdc-icon-size: 12px;
  }
  .label {
    color: var(--secondary-text-color);
    font-size: 12px;
    max-width: 80px;
    text-overflow: ellipsis;
    white-space: nowrap;
    overflow: hidden;
  }
  line,
  path {
    stroke: var(--disabled-text-color);
    stroke-width: 1;
    fill: none;
  }
  .circle svg {
    position: absolute;
    fill: none;
    stroke-width: 4px;
    width: 100%;
    height: 100%;
    top: 0;
    left: 0;
  }

  span.secondary-info {
    color: var(--primary-text-color);
    font-size: 12px;
    max-width: 60px;
    text-overflow: ellipsis;
    white-space: nowrap;
    overflow: hidden;
  }

  .individual2 path,
  .individual2 circle {
    stroke: var(--individualtwo-color);
  }

  #individual1-icon {
    color: var(--icon-individualone-color);
  }
  #individual2-icon {
    color: var(--icon-individualtwo-color);
  }
  #solar-icon {
    color: var(--icon-solar-color);
  }
  circle.individual2 {
    stroke-width: 4;
    fill: var(--individualtwo-color);
  }
  .individual2 .circle {
    border-color: var(--individualtwo-color);
  }
  .individual1 path,
  .individual1 circle {
    stroke: var(--individualone-color);
  }
  circle.individual1 {
    stroke-width: 4;
    fill: var(--individualone-color);
  }
  .individual1 .circle {
    border-color: var(--individualone-color);
  }
  .circle-container.low-carbon {
    margin-right: 4px;
    height: 130px;
  }
  .low-carbon path {
    stroke: var(--non-fossil-color);
  }
  .low-carbon .circle {
    border-color: var(--non-fossil-color);
  }
  .low-carbon ha-icon:not(.small) {
    color: var(--icon-non-fossil-color);
  }
  circle.low-carbon {
    stroke-width: 4;
    fill: var(--non-fossil-color);
    stroke: var(--non-fossil-color);
  }
  .solar {
    color: var(--primary-text-color);
  }
  .solar .circle {
    border-color: var(--energy-solar-color);
  }
  .solar ha-icon:not(.small) {
    color: var(--icon-solar-color);
  }
  circle.solar,
  path.solar {
    stroke: var(--energy-solar-color);
  }
  circle.solar {
    stroke-width: 4;
    fill: var(--energy-solar-color);
  }
  .battery .circle {
    border-color: var(--circle-battery-color);
  }
  circle.battery,
  path.battery {
    stroke: var(--energy-battery-out-color);
  }
  path.battery-home,
  circle.battery-home {
    stroke: var(--energy-battery-out-color);
  }
  circle.battery-home {
    stroke-width: 4;
    fill: var(--energy-battery-out-color);
  }
  path.battery-solar,
  circle.battery-solar {
    stroke: var(--energy-battery-in-color);
  }
  circle.battery-solar {
    stroke-width: 4;
    fill: var(--energy-battery-in-color);
  }
  .battery-in {
    color: var(--energy-battery-in-color);
  }
  .battery-out {
    color: var(--energy-battery-out-color);
  }
  path.battery-from-grid {
    stroke: var(--energy-grid-consumption-color);
  }
  path.battery-to-grid {
    stroke: var(--energy-grid-return-color);
  }
  .battery ha-icon:not(.small) {
    color: var(--icon-battery-color);
  }

  path.return,
  circle.return,
  circle.battery-to-grid {
    stroke: var(--energy-grid-return-color);
  }
  circle.return,
  circle.battery-to-grid {
    stroke-width: 4;
    fill: var(--energy-grid-return-color);
  }
  .return {
    color: var(--energy-grid-return-color);
  }
  .grid .circle {
    border-color: var(--circle-grid-color);
  }
  .consumption {
    color: var(--energy-grid-consumption-color);
  }
  circle.grid,
  circle.battery-from-grid,
  path.grid {
    stroke: var(--energy-grid-consumption-color);
  }
  circle.grid,
  circle.battery-from-grid {
    stroke-width: 4;
    fill: var(--energy-grid-consumption-color);
  }
  .grid ha-icon:not(.small) {
    color: var(--icon-grid-color);
  }
  .home .circle {
    border-width: 0;
    border-color: var(--primary-color);
  }
  .home .circle.border {
    border-width: 2px;
  }
  .home ha-icon:not(.small) {
    color: var(--icon-home-color);
  }
  .circle svg circle {
    animation: rotate-in 0.6s ease-in;
    transition: stroke-dashoffset 0.4s, stroke-dasharray 0.4s;
    fill: none;
  }
  span.solar {
    color: var(--text-solar-color);
  }

  span.low-carbon {
    color: var(--text-non-fossil-color);
  }

  span.low-carbon.secondary-info {
    color: var(--secondary-text-non-fossil-color);
  }

  #home-circle {
    color: var(--text-home-color);
  }

  .individual1 .circle {
    color: var(--text-individualone-color);
  }

  .individual2 .circle {
    color: var(--text-individualtwo-color);
  }

  .individual1 span.secondary-info {
    color: var(--secondary-text-individualone-color);
  }

  .individual2 span.secondary-info {
    color: var(--secondary-text-individualtwo-color);
  }

  .solar span.secondary-info {
    color: var(--secondary-text-solar-color);
  }

  .grid span.secondary-info {
    color: var(--secondary-text-grid-color);
  }

  .home span.secondary-info {
    color: var(--secondary-text-home-color);
  }

  .circle-container.grid-main {
    margin: 0 4px;
    height: 130px;
  }
  .grid-main .circle {
    border-color: var(--circle-grid-main-color);
  }
  .grid-main ha-icon:not(.small) {
    color: var(--icon-grid-main-color);
  }
  circle.grid-main,
  path.grid-main {
    stroke: var(--energy-grid-consumption-color);
  }
  circle.grid-main {
    stroke-width: 4;
    fill: var(--energy-grid-consumption-color);
  }
  .grid-main span.secondary-info {
    color: var(--secondary-text-grid-main-color);
  }

  .circle-container.intermediate {
    height: 130px;
  }
  .intermediate-0 .circle {
    border-color: var(--intermediate-0-color);
  }
  .intermediate-0 ha-icon:not(.small) {
    color: var(--icon-intermediate-0-color);
  }
  .intermediate-0 path,
  .intermediate-0 circle {
    stroke: var(--intermediate-0-color);
  }
  circle.intermediate-0 {
    stroke-width: 4;
    fill: var(--intermediate-0-color);
  }
  .intermediate-0 .circle {
    color: var(--text-intermediate-0-color);
  }
  .intermediate-0 span.secondary-info {
    color: var(--secondary-text-intermediate-0-color);
  }
  .intermediate-1 .circle {
    border-color: var(--intermediate-1-color);
  }
  .intermediate-1 ha-icon:not(.small) {
    color: var(--icon-intermediate-1-color);
  }
  .intermediate-1 path,
  .intermediate-1 circle {
    stroke: var(--intermediate-1-color);
  }
  circle.intermediate-1 {
    stroke-width: 4;
    fill: var(--intermediate-1-color);
  }
  .intermediate-1 .circle {
    color: var(--text-intermediate-1-color);
  }
  .intermediate-1 span.secondary-info {
    color: var(--secondary-text-intermediate-1-color);
  }

  #battery-state-of-charge-text {
    color: var(--text-battery-state-of-charge-color);
  }

  @keyframes rotate-in {
    from {
      stroke-dashoffset: 238.76104;
      stroke-dasharray: 238.76104;
    }
  }

  .card-actions a {
    text-decoration: none;
  }

  .home-circle-sections {
    pointer-events: none;
  }
`;
