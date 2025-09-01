import React, { useState } from "react";

type TreeNode = {
  id: string;
  label: string;
  children?: TreeNode[];
};

type ParentState = {
  checked: boolean;
  indeterminate: boolean;
};

const data: TreeNode[] = [
  {
    id: "fruits",
    label: "Fruits",
    children: [
      { id: "apple", label: "Apple" },
      { id: "banana", label: "Banana" },
      { id: "orange", label: "Orange" },
    ],
  },
  {
    id: "vegetables",
    label: "Vegetables",
    children: [
      { id: "carrot", label: "Carrot" },
      { id: "potato", label: "Potato" },
      { id: "tomato", label: "Tomato" },
    ],
  },
];

export default function NestedCheckbox(): React.ReactElement {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  // Recursive function to get all child IDs
  const getAllChildIds = (node: TreeNode): string[] => {
    if (!node.children) return [node.id];
    return [node.id, ...node.children.flatMap(getAllChildIds)];
  };

  // Toggle a node and its children
  const toggleNode = (node: TreeNode, value: boolean) => {
    const allIds = getAllChildIds(node);
    setChecked((prev) => {
      const updated = { ...prev };
      allIds.forEach((id) => (updated[id] = value));
      return updated;
    });
  };

  // Handle individual leaf check
  const toggleLeaf = (id: string, value: boolean) => {
    setChecked((prev) => ({ ...prev, [id]: value }));
  };

  // Determine if parent is checked/indeterminate
  const getParentState = (node: TreeNode): ParentState => {
    if (!node.children) {
      return { checked: !!checked[node.id], indeterminate: false };
    }

    const childStates: boolean[] = node.children.map(
      (c) => getParentState(c).checked
    );
    const allChecked: boolean = childStates.every(Boolean);
    const someChecked: boolean = childStates.some(Boolean);

    return {
      checked: allChecked,
      indeterminate: !allChecked && someChecked,
    };
  };

  const renderNode = (node: TreeNode): React.ReactElement => {
    const { checked: isChecked, indeterminate } = getParentState(node);

    return (
      <div
        key={node.id}
        className="node"
        style={{ marginLeft: 12, marginTop: 6 }}
      >
        <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <input
            type="checkbox"
            checked={isChecked}
            ref={(el: HTMLInputElement | null) => {
              if (el) el.indeterminate = indeterminate;
            }}
            onChange={(e) =>
              node.children
                ? toggleNode(node, e.target.checked)
                : toggleLeaf(node.id, e.target.checked)
            }
          />
          {node.label}
        </label>
        {node.children && (
          <div style={{ marginLeft: 20 }}>
            {node.children.map((child) => renderNode(child))}
          </div>
        )}
      </div>
    );
  };

  const allChecked = data.every((n) => getParentState(n).checked);
  const someChecked = data.some((n) => getParentState(n).checked);

  // Collect all selected items (only leaf nodes, not categories)
  const selectedItems: string[] = [];
  const collectSelected = (node: TreeNode) => {
    if (!node.children) {
      if (checked[node.id]) selectedItems.push(node.label);
    } else {
      node.children.forEach(collectSelected);
    }
  };
  data.forEach(collectSelected);

  return (
    <div style={{ padding: 16, fontFamily: "Arial, sans-serif" }}>
      <label
        style={{
          fontWeight: "700",
          display: "flex",
          gap: 6,
          alignItems: "center",
          marginBottom: 10,
        }}
      >
        <input
          type="checkbox"
          checked={allChecked}
          ref={(el: HTMLInputElement | null) => {
            if (el) el.indeterminate = someChecked && !allChecked;
          }}
          onChange={(e) => {
            data.forEach((node) => toggleNode(node, e.target.checked));
          }}
        />
        Select All
      </label>

      <div style={{ marginTop: 8 }}>{data.map((node) => renderNode(node))}</div>

      {/* Show Selected Items */}
      <div style={{ marginTop: 20 }}>
        <h3>Selected Items:</h3>
        {selectedItems.length > 0 ? (
          <ul>
            {selectedItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : (
          <p style={{ color: "gray" }}>None selected</p>
        )}
      </div>
    </div>
  );
}
