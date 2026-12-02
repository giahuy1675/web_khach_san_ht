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
    amenities,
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
    const { amenityIds, ...input } = values;
    const result = await saveRoomTypeAndAmenities(
      editingRoomType?.id ?? null,
      input,
      amenityIds,
    );

    if (result.success) {
      setIsEditorOpen(false);
      setEditingRoomType(null);
      return true;
    }

    if (!editingRoomType && result.roomType) {
      setEditingRoomType({
        ...result.roomType,
        amenities: amenities.filter((amenity) => amenityIds.includes(amenity.id)),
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
        amenities={amenities}
        isSaving={isSaving}
        onCancel={() => setIsEditorOpen(false)}
        onSubmit={saveRoomType}
      />
    </div>
  );
}
