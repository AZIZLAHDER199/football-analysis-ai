"""Associate ByteTrack observations using camera motion, body size and shirt colour."""
from dataclasses import dataclass

import cv2
import numpy as np
from scipy.optimize import linear_sum_assignment


@dataclass
class State:
    xy: np.ndarray
    velocity: np.ndarray
    height: float
    shirt: np.ndarray
    last: int
    raw: int | None


class IdentityTracker:
    config = dict(memory_samples=60, confirmation_hits=3, confirmation_window=5, containment=0.74, max_cost=1.55,
                  appearance_weight=0.55, size_weight=0.85, byte_bonus=0.27,
                  velocity_weight=0.55, camera="LK + RANSAC similarity")

    def __init__(self):
        self.states = {}
        self.next_id = 1
        self.frame = 0
        self.previous = None
        self.confirmed = set()
        self.byte_ids = set()
        self.history = {}
        self.duplicates = 0

    def unique_people(self, objects):
        """Discard overlapping duplicate hypotheses for a single body across classes."""
        kept = []
        for item in sorted(objects, key=lambda o: -o["confidence"]):
            if item["class"] == "ball":
                kept.append(item)
                continue
            x, y, u, v = item["bbox"]
            area = (u-x)*(v-y)
            for other in kept:
                if other["class"] == "ball":
                    continue
                a, b, c, d = other["bbox"]
                overlap = max(0, min(u,c)-max(x,a))*max(0, min(v,d)-max(y,b))
                if overlap > self.config["containment"] * min(area, (c-a)*(d-b)):
                    self.duplicates += 1
                    break
            else:
                kept.append(item)
        return kept

    def _move_camera(self, frame):
        scale = min(1., 720 / frame.shape[1])
        gray = cv2.cvtColor(cv2.resize(frame, None, fx=scale, fy=scale), cv2.COLOR_BGR2GRAY)
        previous, self.previous = self.previous, gray
        if previous is None:
            return
        pts = cv2.goodFeaturesToTrack(previous, 400, 0.01, 10)
        if pts is None or len(pts) < 12:
            return
        new, valid, _ = cv2.calcOpticalFlowPyrLK(previous, gray, pts, None)
        ok = valid.ravel().astype(bool)
        if ok.sum() < 12:
            return
        affine, mask = cv2.estimateAffinePartial2D(pts[ok]/scale, new[ok]/scale,
                                                   ransacReprojThreshold=4/scale)
        if affine is None or mask.sum() < 10 or not 0.85 < affine[0, 0] < 1.15:
            return
        for s in self.states.values():
            s.xy = affine[:, :2] @ s.xy + affine[:, 2]
            s.velocity = affine[:, :2] @ s.velocity
            s.height *= affine[0, 0]

    def update(self, frame, objects):
        self.frame += 1
        cfg = self.config
        self.states = {k: v for k, v in self.states.items()
                       if self.frame - v.last <= cfg["memory_samples"]}
        self._move_camera(frame)
        if not objects:
            return
        boxes = np.array([o["bbox"] for o in objects])
        coords = (boxes[:, :2] + boxes[:, 2:]) / 2
        heights = np.maximum(1., boxes[:, 3] - boxes[:, 1])
        colors = np.array([o["shirt"] for o in objects])
        raw = np.array([o.pop("byte_id", -1) for o in objects])
        self.byte_ids.update(int(i) for i in raw if i >= 0)
        keys = list(self.states)
        matches = {}
        if keys:
            costs = []
            for state in self.states.values():
                gap = self.frame - state.last
                predicted = state.xy + state.velocity * min(gap, 4)
                distance = np.linalg.norm(coords - predicted, axis=1) / state.height
                deviation = abs(np.log(heights / state.height))
                shirt = np.linalg.norm(colors - state.shirt, axis=1) / 90.
                motion = distance / (0.7 + 0.32 * min(gap, 10))
                cost = (motion + cfg["size_weight"] * deviation + cfg["appearance_weight"] * shirt
                        + min(0.45, (gap - 1) * 0.04)
                        - cfg["byte_bonus"] * ((raw >= 0) & (raw == state.raw)))
                cost[(deviation > 0.8) | (cost > cfg["max_cost"])] = 1e4
                costs.append(cost)
            rows, cols = linear_sum_assignment(costs)
            matches = {j: keys[i] for i, j in zip(rows, cols) if costs[i][j] < 1e4}
        for j, item in enumerate(objects):
            if j in matches:
                key = matches[j]
                state = self.states[key]
                measured = (coords[j] - state.xy) / (self.frame - state.last)
                alpha = cfg["velocity_weight"]
                state.velocity = alpha * measured + (1-alpha) * state.velocity
                state.xy = coords[j]
                state.height = 0.65 * state.height + 0.35 * heights[j]
                state.shirt = 0.8 * state.shirt + 0.2 * colors[j]
                state.last, state.raw = self.frame, raw[j]

            else:
                key = self.next_id
                self.next_id += 1
                state = State(coords[j], np.zeros(2), heights[j], colors[j], self.frame, raw[j])
                self.states[key] = state
            item["track_id"] = key
            if key in self.confirmed:
                continue
            hits = self.history.setdefault(key, [])
            hits.append(self.frame)
            if len(hits) > cfg["confirmation_hits"]:
                hits.pop(0)
            if len(hits) == cfg["confirmation_hits"] and hits[-1]-hits[0] < cfg["confirmation_window"]:
                self.confirmed.add(key)
