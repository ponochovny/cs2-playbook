export type PriorityLabel = "default" | "best" | "specific";

export type PriorityItem = {
  _id: string;
  labels: PriorityLabel[];
  order: number;
};

export type PriorityGroups<T extends PriorityItem> = {
  default: T[];
  best: T[];
  other: T[];
  specific: T[];
};

export function groupByPriority<T extends PriorityItem>(
  items: T[],
): PriorityGroups<T> {
  const groups: PriorityGroups<T> = {
    default: [],
    best: [],
    other: [],
    specific: [],
  };

  for (const item of items) {
    if (item.labels.includes("default")) {
      groups.default.push(item);
    } else if (item.labels.includes("best")) {
      groups.best.push(item);
    } else if (item.labels.length === 0) {
      groups.other.push(item);
    } else if (item.labels.includes("specific")) {
      groups.specific.push(item);
    }
  }

  for (const key of ["default", "best", "other", "specific"] as const) {
    groups[key].sort((a, b) => a.order - b.order);
  }

  return groups;
}
