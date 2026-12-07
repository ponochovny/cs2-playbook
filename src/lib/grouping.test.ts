import { describe, expect, it } from "vitest";

import { groupByPriority } from "./grouping";

const item = (
  id: string,
  labels: Array<"default" | "best" | "specific">,
  order: number,
) => ({ _id: id, labels, order });

describe("groupByPriority", () => {
  it("uses first matching priority and retains every badge on the item", () => {
    const multi = item("multi", ["best", "specific"], 1);
    const groups = groupByPriority([
      multi,
      item("default", ["default", "best"], 1),
      item("other", [], 1),
      item("specific", ["specific"], 1),
    ]);

    expect(groups.default.map((entry) => entry._id)).toEqual(["default"]);
    expect(groups.best.map((entry) => entry._id)).toEqual(["multi"]);
    expect(groups.other.map((entry) => entry._id)).toEqual(["other"]);
    expect(groups.specific.map((entry) => entry._id)).toEqual(["specific"]);
    expect(multi.labels).toEqual(["best", "specific"]);
  });

  it("sorts items by order without duplication", () => {
    const groups = groupByPriority([
      item("late", ["default"], 20),
      item("early", ["default"], 5),
    ]);

    expect(groups.default.map((entry) => entry._id)).toEqual(["early", "late"]);
  });
});
