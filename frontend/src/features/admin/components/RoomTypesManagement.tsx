"use client";

import { useState } from "react";
import { Alert } from "antd";
import useRoomTypesManagement from "../hooks/useRoomTypesManagement";
import type { ManagedRoomType, RoomTypeInput, RoomTypeUpdateInput } from "../types";
import RoomTypeAmenitiesModal from "./RoomTypeAmenitiesModal";
import RoomTypeEditorModal from "./RoomTypeEditorModal";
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
    errorMessage,
    successMessage,
    retry,
    createRoomType,
    updateRoomType,
    deactivateRoomType,
    setRoomTypeAmenities,
  } = useRoomTypesManagement();
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingRoomType, setEditingRoomType] = useState<ManagedRoomType | null>(null);
  const [amenityRoomType, setAmenityRoomType] = useState<ManagedRoomType | null>(null);

  function openEditor(roomType: ManagedRoomType | null) {
    setEditingRoomType(roomType);
    setIsEditorOpen(true);
  }

  async function saveRoomType(input: RoomTypeUpdateInput) {
    let saved: boolean;
    if (editingRoomType) {
      saved = await updateRoomType(editingRoomType.id, input);
    } else {
      const createInput: RoomTypeInput = {
        code: input.code,
        name: input.name,
        description: input.description,
        basePricePerNight: input.basePricePerNight,
        areaSqm: input.areaSqm,
        bedType: input.bedType,
        viewType: input.viewType,
        maxAdults: input.maxAdults,
        maxChildren: input.maxChildren,
        maxOccupancy: input.maxOccupancy,
        allowsPets: input.allowsPets,
      };
      saved = await createRoomType(createInput);
    }

    if (saved) setIsEditorOpen(false);
    return saved;
  }

  async function saveAmenities(roomTypeId: number, amenityIds: number[]) {
    const saved = await setRoomTypeAmenities(roomTypeId, amenityIds);
    if (saved) setAmenityRoomType(null);
    return saved;
  }

  return (
    <div className={styles.page}>
      {errorMessage ? <Alert type="error" showIcon message={errorMessage} /> : null}
      {successMessage ? <Alert type="success" showIcon message={successMessage} /> : null}
      <RoomTypesTable
        roomTypes={roomTypes}
        includeInactive={includeInactive}
        isLoading={isLoading}
        isSaving={isSaving}
        onIncludeInactiveChange={setIncludeInactive}
        onReload={retry}
        onCreate={() => openEditor(null)}
        onEdit={openEditor}
        onManageAmenities={setAmenityRoomType}
        onDeactivate={deactivateRoomType}
      />
      <RoomTypeEditorModal
        open={isEditorOpen}
        roomType={editingRoomType}
        isSaving={isSaving}
        errorMessage={errorMessage}
        onCancel={() => setIsEditorOpen(false)}
        onSubmit={saveRoomType}
      />
      <RoomTypeAmenitiesModal
        open={amenityRoomType !== null}
        roomType={amenityRoomType}
        amenities={amenities}
        isSaving={isSaving}
        errorMessage={errorMessage}
        onCancel={() => setAmenityRoomType(null)}
        onSubmit={saveAmenities}
      />
    </div>
  );
}
