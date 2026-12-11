"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import type { Point } from "@/lib/math";
import { number } from "@/lib/format";

type Tone = "spring" | "ink" | "muted";

type Axis = { min: number; max: number; ticks: readonly number[] };
type Stroke = { coordinates: readonly Point[]; tone: Tone; dash?: boolean; arrow?: boolean };
type Marker = { point: Point; tone: Tone; label?: string; square?: boolean; ring?: boolean };

export const vectorAxis = { min: -5, max: 5, ticks: [-4, -2, 0, 2, 4] };

function plotFrame(width: number, height: number, horizontal: Axis, vertical: Axis, square: boolean) {
  const availableWidth = width - 60;
  const availableHeight = height - 52;
  const plotWidth = square ? Math.min(availableWidth, availableHeight) : availableWidth;
  const plotHeight = square ? plotWidth : availableHeight;
  const left = (width - plotWidth) / 2 + 8;
  const top = (height - plotHeight) / 2 - 8;

  function position([x, y]: Point): Point {
    return [
      left + (x - horizontal.min) / (horizontal.max - horizontal.min) * plotWidth,
      top + (vertical.max - y) / (vertical.max - vertical.min) * plotHeight,
    ];
  }

  function coordinate([x, y]: Point): Point {
    const clamp = (value: number) => Math.min(Math.max(value, 0), 1);
    return [
      horizontal.min + clamp((x - left) / plotWidth) * (horizontal.max - horizontal.min),
      vertical.max - clamp((y - top) / plotHeight) * (vertical.max - vertical.min),
    ];
  }

  return { left, top, plotWidth, plotHeight, position, coordinate };
}

export function Plot({
  horizontal, vertical, strokes, markers, square = false, onPoint,
}: {
  horizontal: Axis;
  vertical: Axis;
  strokes: readonly Stroke[];
  markers: readonly Marker[];
  square?: boolean;
  onPoint?: (point: Point) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;

    function draw(element: HTMLCanvasElement, context: CanvasRenderingContext2D) {
      const width = element.clientWidth;
      const height = element.clientHeight;
      if (width < 80 || height < 80) return;

      const density = window.devicePixelRatio || 1;
      element.width = Math.round(width * density);
      element.height = Math.round(height * density);
      context.setTransform(density, 0, 0, density, 0, 0);
      const styles = getComputedStyle(element);
      const color = (token: string) => styles.getPropertyValue(token).trim();
      const tones = { spring: color("--spring"), ink: color("--ink"), muted: color("--muted") };
      const { left, top, plotWidth, plotHeight, position } = plotFrame(width, height, horizontal, vertical, square);
      const right = left + plotWidth;
      const bottom = top + plotHeight;

      function line(start: Point, end: Point) {
        context.beginPath();
        context.moveTo(...start);
        context.lineTo(...end);
        context.stroke();
      }

      context.font = '11px "IBM Plex Mono", monospace';
      context.fillStyle = tones.muted;
      context.textAlign = "center";
      context.textBaseline = "top";
      for (const tick of horizontal.ticks) {
        const [x] = position([tick, vertical.min]);
        context.strokeStyle = tick === 0 && square ? tones.muted : color("--line");
        line([x, top], [x, bottom]);
        context.fillText(number(tick, 1), x, bottom + 9);
      }

      context.textAlign = "right";
      context.textBaseline = "middle";
      for (const tick of vertical.ticks) {
        const [, y] = position([horizontal.min, tick]);
        context.strokeStyle = tick === 0 && square ? tones.muted : color("--line");
        line([left, y], [right, y]);
        context.fillText(number(tick, 1), left - 9, y);
      }

      context.save();
      context.beginPath();
      context.rect(left - 8, top - 11, plotWidth + 16, plotHeight + 19);
      context.clip();
      context.lineCap = "round";
      context.lineJoin = "round";

      for (const { coordinates, tone, dash, arrow } of strokes) {
        if (coordinates.length < 2) continue;
        const screen = coordinates.map(position);
        context.lineWidth = dash ? 1.5 : 2.5;
        context.strokeStyle = tones[tone];
        context.setLineDash(dash ? [4, 5] : []);
        context.beginPath();
        context.moveTo(...screen[0]);
        for (const point of screen.slice(1)) context.lineTo(...point);
        context.stroke();

        if (arrow) {
          const [start, tip] = screen.slice(-2);
          const direction = Math.atan2(tip[1] - start[1], tip[0] - start[0]);
          const length = Math.hypot(tip[1] - start[1], tip[0] - start[0]);
          const wing = Math.min(length / 2, 10);
          for (const offset of [-0.54, 0.54]) {
            line(tip, [tip[0] - wing * Math.cos(direction + offset), tip[1] - wing * Math.sin(direction + offset)]);
          }
        }
      }
      context.restore();

      context.textAlign = "left";
      context.textBaseline = "bottom";
      for (const { point, label, tone, square: box, ring } of markers) {
        const [x, y] = position(point);
        context.fillStyle = tones[tone];
        context.strokeStyle = tones[tone];
        context.lineWidth = 1.5;
        if (box) {
          context.fillRect(x - 4, y - 4, 8, 8);
        } else {
          context.beginPath();
          context.arc(x, y, 4.5, 0, 2 * Math.PI);
          context.fill();
        }
        if (ring) {
          context.beginPath();
          context.arc(x, y, 8, 0, 2 * Math.PI);
          context.stroke();
        }
        if (label) context.fillText(label, Math.min(x + 10, width - context.measureText(label).width - 6), y - 5);
      }
    }

    const redraw = () => draw(element, context);
    redraw();
    const observer = new ResizeObserver(redraw);
    observer.observe(element);
    return () => observer.disconnect();
  }, [horizontal, vertical, strokes, markers, square]);

  function move(event: PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const frame = plotFrame(rect.width, rect.height, horizontal, vertical, square);
    const point = frame.coordinate([event.clientX - rect.left, event.clientY - rect.top]);
    onPoint?.([Math.round(point[0] * 10) / 10, Math.round(point[1] * 10) / 10]);
  }

  return (
    <canvas
      ref={canvas} className={onPoint ? "plot plot-draggable" : "plot"} aria-hidden="true"
      onPointerDown={onPoint ? (event) => {
        if (!event.isPrimary || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        move(event);
      } : undefined}
      onPointerMove={onPoint ? (event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) move(event);
      } : undefined}
    />
  );
}
