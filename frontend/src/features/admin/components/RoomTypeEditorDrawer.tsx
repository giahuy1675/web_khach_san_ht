"use client";

import { useEffect } from "react";
import {
  Button,
  Drawer,
  Form,
  Space,
  Tabs,
} from "antd";
import type {
  ManagedAmenityGroup,
  ManagedRoomType,
  RoomTypeEditorFormValues,
  RoomTypeUpdateInput,
} from "../types";
import RoomTypeAmenitiesTab from "./RoomTypeAmenitiesTab";
import RoomTypeGeneralFields from "./RoomTypeGeneralFields";
import RoomTypeSeasonalPricingTab from "./RoomTypeSeasonalPricingTab";
import CloudinaryImageManager from "./CloudinaryImageManager";

export type RoomTypeEditorValues = RoomTypeEditorFormValues;

type RoomTypeEditorDrawerProps = {
  open: boolean;
  roomType: ManagedRoomType | null;
  amenityGroups: ManagedAmenityGroup[];
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (input: RoomTypeEditorValues) => Promise<boolean>;
};

export default function RoomTypeEditorDrawer({
  open,
  roomType,
  amenityGroups,
  isSaving,
  onCancel,
  onSubmit,
}: RoomTypeEditorDrawerProps) {
  const [form] = Form.useForm<RoomTypeEditorValues>();

  useEffect(() => {
    if (!open) return;
    form.setFieldsValue({
      name: roomType?.name ?? "",
      description: roomType?.description ?? "",
      basePricePerNight: roomType?.basePricePerNight ?? 0,
      areaSqm: roomType?.areaSqm ?? 1,
      bedType: roomType?.bedType ?? "",
      viewType: roomType?.viewType ?? "",
      maxAdults: roomType?.maxAdults ?? 1,
      maxChildren: roomType?.maxChildren ?? 0,
      maxOccupancy: roomType?.maxOccupancy ?? 1,
      allowsPets: roomType?.allowsPets ?? false,
      isActive: roomType?.isActive ?? true,
      amenityGroupIds: roomType?.amenityGroupIds ?? [],
    });
  }, [form, open, roomType]);

  function submit(values: RoomTypeEditorValues) {
    const { amenityGroupIds, ...roomTypeValues } = values;
    const input: RoomTypeUpdateInput = {
      ...roomTypeValues,
      name: roomTypeValues.name.trim(),
      description: roomTypeValues.description.trim(),
      bedType: roomTypeValues.bedType.trim(),
      viewType: roomTypeValues.viewType.trim(),
    };
    void onSubmit({ ...input, amenityGroupIds });
  }

  function cancel() {
    if (!isSaving) onCancel();
  }

  return (
    <Drawer
      title={roomType ? "Cập nhật hạng phòng" : "Thêm hạng phòng"}
      open={open}
      width="min(960px, 100vw)"
      onClose={cancel}
      styles={{ body: { paddingBottom: 80 } }}
      extra={
        <Space>
          <Button onClick={cancel} disabled={isSaving}>
            Hủy
          </Button>
          <Button type="primary" onClick={() => form.submit()} loading={isSaving}>
            Lưu
          </Button>
        </Space>
      }
      destroyOnHidden
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={submit}
      >
        <Tabs
          defaultActiveKey="details"
          items={[
            {
              key: "details",
              label: "Thông tin chung",
              children: <RoomTypeGeneralFields form={form} roomType={roomType} />,
            },
            {
              key: "amenities",
              label: "Tiện nghi",
              children: (
                <RoomTypeAmenitiesTab
                  form={form}
                  roomType={roomType}
                  amenityGroups={amenityGroups}
                />
              ),
            },
            {
              key: "seasonal-pricing",
              label: "Giá theo mùa",
              disabled: !roomType,
              children: <RoomTypeSeasonalPricingTab roomTypeId={roomType?.id ?? null} />,
            },
            {
              key: "images",
              label: "Hình ảnh",
              disabled: !roomType,
              children: roomType ? (
                <CloudinaryImageManager
                  key={roomType.id}
                  ownerType="RoomType"
                  ownerId={roomType.id}
                  title="Ảnh hạng phòng"
                />
              ) : null,
            },
          ]}
        />
      </Form>
    </Drawer>
  );
}
