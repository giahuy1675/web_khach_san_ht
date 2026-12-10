"use client";

import { ConfigProvider, Empty, Flex, Form, Select, Tag, Typography } from "antd";
import type { FormInstance } from "antd";
import type {
  ManagedAmenityGroup,
  ManagedRoomType,
  RoomTypeEditorFormValues,
} from "../types";

type RoomTypeAmenitiesTabProps = {
  form: FormInstance<RoomTypeEditorFormValues>;
  roomType: ManagedRoomType | null;
  amenityGroups: ManagedAmenityGroup[];
};

export default function RoomTypeAmenitiesTab({
  form,
  roomType,
  amenityGroups,
}: RoomTypeAmenitiesTabProps) {
  const selectedIds = Form.useWatch("amenityGroupIds", form) ?? [];
  const availableGroups = amenityGroups.filter(
    (group) => group.roomTypeId === null || group.roomTypeId === roomType?.id,
  );
  const selectedGroups = amenityGroups.filter((group) => selectedIds.includes(group.id));

  return (
    <>
      <ConfigProvider
        theme={{
          token: {
            controlItemBgActiveHover: "#dceaff",
          },
          components: {
            Select: {
              optionActiveBg: "#f3f7fc",
              optionSelectedBg: "#e8f1ff",
              optionSelectedColor: "#202124",
            },
          },
        }}
      >
        <Form.Item
          label="Nhóm tiện nghi"
          name="amenityGroupIds"
          extra="Mỗi nhóm chỉ gán cho một hạng phòng."
        >
          <Select
            mode="multiple"
            allowClear
            showSearch
            optionFilterProp="label"
            maxTagCount="responsive"
            disabled={availableGroups.length === 0}
            placeholder="Chọn một hoặc nhiều nhóm tiện nghi"
            options={availableGroups.map((group) => ({
              value: group.id,
              label: `${group.name} (${group.amenities.length} tiện nghi)`,
            }))}
          />
        </Form.Item>
      </ConfigProvider>
      <Typography.Title level={5}>Danh sách tiện nghi được gán</Typography.Title>
      {selectedGroups.length === 0 ? (
        <Empty
          description="Hạng phòng này chưa được gán nhóm tiện nghi."
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      ) : (
        <Flex vertical gap="middle">
          {selectedGroups.map((group) => (
            <section key={group.id} aria-label={group.name}>
              <Typography.Text strong>{group.name}</Typography.Text>
              <Flex gap="small" wrap style={{ marginTop: 8 }}>
                {group.amenities.map((amenity) => (
                  <Tag key={amenity.id} color="geekblue">{amenity.name}</Tag>
                ))}
              </Flex>
            </section>
          ))}
        </Flex>
      )}
    </>
  );
}
