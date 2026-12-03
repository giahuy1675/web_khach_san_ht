"use client";

import { useState } from "react";
import useRoomTypesManagement from "../hooks/useRoomTypesManagement";
import type { ManagedRoomType } from "../types";
import RoomTypeEditorDrawer, { type RoomTypeEditorValues } from "./RoomTypeEditorDrawer";
import RoomTypesTable from "./RoomTypesTable";
import styles from "./RoomTypesManagement.module.css";

export default function RoomTypesManagement() {
  const {
    roomTypes,
    amenityGroups,
    includeInactive,
    setIncludeInactive,
    isLoading,
    isSaving,
    retry,
    saveRoomTypeAndAmenities,
    deactivateRoomType,
  } = useRoomTypesManagement();
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingRoomType, setEditingRoomType] = useState<ManagedRoomType | null>(null);

  function openEditor(roomType: ManagedRoomType | null) {
    setEditingRoomType(roomType);
    setIsEditorOpen(true);
  }

  async function saveRoomType(values: RoomTypeEditorValues) {
    const { amenityGroupIds, ...input } = values;
    const result = await saveRoomTypeAndAmenities(
      editingRoomType?.id ?? null,
      input,
      amenityGroupIds,
    );

    if (result.success) {
      if (!editingRoomType && result.roomType) {
        setEditingRoomType({
          ...result.roomType,
        });
        return true;
      }

      setIsEditorOpen(false);
      setEditingRoomType(null);
      return true;
    }

    if (!editingRoomType && result.roomType) {
      setEditingRoomType({
        ...result.roomType,
        amenityGroupIds,
        amenities: amenityGroups.filter((group) => amenityGroupIds.includes(group.id)).flatMap((group) => group.amenities),
      });
    }

    return false;
  }

  return (
    <div className={styles.page}>
      <RoomTypesTable
        roomTypes={roomTypes}
        includeInactive={includeInactive}
        isLoading={isLoading}
        isSaving={isSaving}
        onIncludeInactiveChange={setIncludeInactive}
        onReload={retry}
        onCreate={() => openEditor(null)}
        onEdit={openEditor}
        onDeactivate={deactivateRoomType}
      />
      <RoomTypeEditorDrawer
        open={isEditorOpen}
        roomType={editingRoomType}
        amenityGroups={amenityGroups}
        isSaving={isSaving}
        onCancel={() => setIsEditorOpen(false)}
        onSubmit={saveRoomType}
      />
    </div>
  );
}
