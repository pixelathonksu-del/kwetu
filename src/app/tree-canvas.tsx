"use client";

import { useMemo, useState } from "react";

export type TreePerson = {
  id: string;
  names: Record<string, unknown>;
  birth_date: string | null;
  death_date?: string | null;
  is_living?: boolean | null;
  linked_user_id?: string | null;
};

export type TreeRelationship = {
  id: string;
  from_person_id: string;
  to_person_id: string;
  type: string;
};

type TreeMode = "all" | "ancestors" | "descendants" | "hourglass";

const parentTypes = new Set([
  "biological_parent",
  "adoptive_parent",
  "step_parent",
  "guardian",
]);

const cardWidth = 176;
const columnGap = 48;
const rowGap = 128;
const margin = 52;

function personName(person: TreePerson): string {
  const preferred = person.names.preferred;
  if (typeof preferred === "string" && preferred.trim()) return preferred;
  const given = person.names.given;
  const family = person.names.family;
  const parts = [given, family].filter(
    (part): part is string => typeof part === "string" && part.trim().length > 0,
  );
  return parts.join(" ") || "—";
}

function visiblePeople(
  people: TreePerson[],
  relationships: TreeRelationship[],
  selectedId: string,
  mode: TreeMode,
): Set<string> {
  const allIds = new Set(people.map((person) => person.id));
  if (mode === "all" || !selectedId) return allIds;
  const visible = new Set([selectedId]);
  const parentEdges = relationships.filter(
    (relationship) =>
      parentTypes.has(relationship.type) &&
      allIds.has(relationship.from_person_id) &&
      allIds.has(relationship.to_person_id),
  );
  let changed = true;
  while (changed) {
    changed = false;
    for (const edge of parentEdges) {
      const includeParent =
        (mode === "ancestors" || mode === "hourglass") &&
        visible.has(edge.to_person_id);
      const includeChild =
        (mode === "descendants" || mode === "hourglass") &&
        visible.has(edge.from_person_id);
      if (includeParent && !visible.has(edge.from_person_id)) {
        visible.add(edge.from_person_id);
        changed = true;
      }
      if (includeChild && !visible.has(edge.to_person_id)) {
        visible.add(edge.to_person_id);
        changed = true;
      }
    }
  }
  return visible;
}

function generationLevels(
  people: TreePerson[],
  relationships: TreeRelationship[],
  visible: Set<string>,
  selectedId: string,
  mode: TreeMode,
): Map<string, number> {
  const levels = new Map<string, number>();
  const parentEdges = relationships.filter(
    (relationship) =>
      parentTypes.has(relationship.type) &&
      visible.has(relationship.from_person_id) &&
      visible.has(relationship.to_person_id),
  );

  if (mode !== "all" && selectedId && visible.has(selectedId)) {
    levels.set(selectedId, 0);
    for (let pass = 0; pass < people.length; pass += 1) {
      for (const edge of parentEdges) {
        const parentLevel = levels.get(edge.from_person_id);
        const childLevel = levels.get(edge.to_person_id);
        if (
          (mode === "descendants" || mode === "hourglass") &&
          parentLevel !== undefined &&
          childLevel === undefined
        ) {
          levels.set(edge.to_person_id, parentLevel + 1);
        }
        if (
          (mode === "ancestors" || mode === "hourglass") &&
          childLevel !== undefined &&
          parentLevel === undefined
        ) {
          levels.set(edge.from_person_id, childLevel - 1);
        }
      }
    }
  } else {
    const children = new Set(parentEdges.map((edge) => edge.to_person_id));
    for (const person of people) {
      if (visible.has(person.id) && !children.has(person.id)) levels.set(person.id, 0);
    }
    for (let pass = 0; pass < people.length; pass += 1) {
      for (const edge of parentEdges) {
        const parentLevel = levels.get(edge.from_person_id);
        if (parentLevel !== undefined && !levels.has(edge.to_person_id)) {
          levels.set(edge.to_person_id, parentLevel + 1);
        }
      }
    }
  }

  for (const person of people) {
    if (visible.has(person.id) && !levels.has(person.id)) levels.set(person.id, 0);
  }
  const minimum = Math.min(0, ...levels.values());
  for (const [id, level] of levels) levels.set(id, level - minimum);
  return levels;
}

export function TreeCanvas({
  people,
  relationships,
  selectedId,
  onSelect,
  labels,
}: {
  people: TreePerson[];
  relationships: TreeRelationship[];
  selectedId: string;
  onSelect: (personId: string) => void;
  labels: {
    all: string;
    ancestors: string;
    descendants: string;
    hourglass: string;
    choosePerson: string;
    zoomIn: string;
    zoomOut: string;
    resetZoom: string;
    emptyTitle: string;
    emptyDescription: string;
    born: string;
    living: string;
    deceased: string;
    treeLabel: string;
  };
}) {
  const [mode, setMode] = useState<TreeMode>("all");
  const [zoom, setZoom] = useState(1);
  const [focusedPersonId, setFocusedPersonId] = useState(selectedId);
  const activePersonId = selectedId || focusedPersonId;

  const layout = useMemo(() => {
    const visible = visiblePeople(people, relationships, activePersonId, mode);
    const levels = generationLevels(
      people,
      relationships,
      visible,
      activePersonId,
      mode,
    );
    const byLevel = new Map<number, TreePerson[]>();
    for (const person of people) {
      if (!visible.has(person.id)) continue;
      const level = levels.get(person.id) ?? 0;
      const row = byLevel.get(level) ?? [];
      row.push(person);
      byLevel.set(level, row);
    }

    const positions = new Map<string, { x: number; y: number }>();
    let columns = 1;
    for (const [level, row] of byLevel) {
      columns = Math.max(columns, row.length);
      row.forEach((person, index) => {
        positions.set(person.id, {
          x: margin + index * (cardWidth + columnGap),
          y: margin + level * rowGap,
        });
      });
    }
    const rows = Math.max(0, ...byLevel.keys()) + 1;
    return {
      visible,
      positions,
      width: margin * 2 + columns * cardWidth + (columns - 1) * columnGap,
      height: margin * 2 + rows * rowGap,
    };
  }, [activePersonId, mode, people, relationships]);

  const visibleRelationships = relationships.filter(
    (relationship) =>
      layout.visible.has(relationship.from_person_id) &&
      layout.visible.has(relationship.to_person_id),
  );

  if (people.length === 0) {
    return (
      <div className="tree-empty">
        <div className="empty-tree-mark" aria-hidden="true">⌘</div>
        <h3>{labels.emptyTitle}</h3>
        <p>{labels.emptyDescription}</p>
      </div>
    );
  }

  return (
    <section className="tree-view" aria-label={labels.treeLabel}>
      <div className="tree-toolbar">
        <div className="tree-modes" role="group" aria-label={labels.treeLabel}>
          {([
            ["all", labels.all],
            ["ancestors", labels.ancestors],
            ["descendants", labels.descendants],
            ["hourglass", labels.hourglass],
          ] as const).map(([value, label]) => (
            <button
              aria-pressed={mode === value}
              className={`tree-mode ${mode === value ? "active" : ""}`}
              key={value}
              onClick={() => setMode(value)}
              type="button"
            >
              {label}
            </button>
          ))}
        </div>
        <div className="tree-zoom-controls" aria-label={labels.treeLabel}>
          <button
            aria-label={labels.zoomOut}
            onClick={() => setZoom((value) => Math.max(0.65, value - 0.1))}
            type="button"
          >
            −
          </button>
          <button
            className="zoom-value"
            onClick={() => setZoom(1)}
            title={labels.resetZoom}
            type="button"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            aria-label={labels.zoomIn}
            onClick={() => setZoom((value) => Math.min(1.5, value + 0.1))}
            type="button"
          >
            +
          </button>
        </div>
      </div>
      {mode !== "all" && (
        <label className="tree-person-picker">
          <span>{labels.choosePerson}</span>
          <select
            onChange={(event) => {
              setFocusedPersonId(event.target.value);
              onSelect(event.target.value);
            }}
            value={activePersonId}
          >
            {people.map((person) => (
              <option key={person.id} value={person.id}>{personName(person)}</option>
            ))}
          </select>
        </label>
      )}
      <div className="tree-scroll" tabIndex={0}>
        <div
          className="tree-stage"
          style={{
            width: layout.width * zoom,
            height: layout.height * zoom,
          }}
        >
          <div
            className="tree-stage-inner"
            style={{
              width: layout.width,
              height: layout.height,
              transform: `scale(${zoom})`,
            }}
          >
            <svg
              aria-hidden="true"
              className="tree-lines"
              height={layout.height}
              width={layout.width}
            >
              {visibleRelationships.map((relationship) => {
                const from = layout.positions.get(relationship.from_person_id);
                const to = layout.positions.get(relationship.to_person_id);
                if (!from || !to) return null;
                const startX = from.x + cardWidth / 2;
                const startY = from.y + 75;
                const endX = to.x + cardWidth / 2;
                const endY = to.y;
                const controlY = (startY + endY) / 2;
                return (
                  <path
                    className={parentTypes.has(relationship.type) ? "tree-edge" : "tree-edge partner-edge"}
                    d={`M ${startX} ${startY} C ${startX} ${controlY}, ${endX} ${controlY}, ${endX} ${endY}`}
                    key={relationship.id}
                  />
                );
              })}
            </svg>
            {people.filter((person) => layout.visible.has(person.id)).map((person) => {
              const position = layout.positions.get(person.id);
              if (!position) return null;
              const isSelected = person.id === activePersonId;
              const initials = personName(person).trim().slice(0, 1).toUpperCase();
              return (
                <button
                  aria-pressed={isSelected}
                  className={`tree-node ${isSelected ? "selected" : ""}`}
                  key={person.id}
                  onClick={() => {
                    setFocusedPersonId(person.id);
                    onSelect(person.id);
                  }}
                  style={{ left: position.x, top: position.y, width: cardWidth }}
                  type="button"
                >
                  <span className="tree-node-avatar">{initials}</span>
                  <span className="tree-node-info">
                    <strong>{personName(person)}</strong>
                    <small>
                        {person.is_living === false || person.death_date
                          ? labels.deceased
                          : person.birth_date
                            ? `${labels.born} ${person.birth_date}`
                            : labels.living}
                    </small>
                  </span>
                  <span className="tree-node-menu" aria-hidden="true">···</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <div className="tree-footer">
        <span><i className="legend-dot living-dot" /> {labels.living}</span>
        <span><i className="legend-dot deceased-dot" /> {labels.deceased}</span>
        <span>{people.length} {labels.treeLabel}</span>
      </div>
    </section>
  );
}
