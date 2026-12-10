"use client";

import { useState } from "react";
import { Alert, Button, Card, Drawer, Form, Space } from "antd";
import CreateBookingFields from "./CreateBookingFields";
import type {
  AvailableRoomType,
  CreateBookingFormValues,
  CreateBookingInput,
  RoomAvailabilitySearch,
} from "../types";

type CreateBookingDrawerProps = {
  open: boolean;
  isSaving: boolean;
  errorMessage: string;
  priceChangeQuote: AvailableRoomType | null;
  initialRoomTypeId?: number;
  initialRoomNumber?: string;
  onCancel: () => void;
  onSearchAvailability: (query: RoomAvailabilitySearch) => Promise<AvailableRoomType[]>;
  onCreateBooking: (
    input: CreateBookingInput,
    onPriceChange: (quote: AvailableRoomType) => void,
  ) => Promise<boolean>;
};

function toLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDefaultDates(): Pick<CreateBookingFormValues, "checkInDate" | "checkOutDate"> {
  const checkIn = new Date();
  const checkOut = new Date();
  checkOut.setDate(checkOut.getDate() + 1);
  return {
    checkInDate: toLocalDateString(checkIn),
    checkOutDate: toLocalDateString(checkOut),
  };
}

export default function CreateBookingDrawer({
  open,
  isSaving,
  errorMessage,
  priceChangeQuote,
  initialRoomTypeId,
  initialRoomNumber,
  onCancel,
  onSearchAvailability,
  onCreateBooking,
}: CreateBookingDrawerProps) {
  const [form] = Form.useForm<CreateBookingFormValues>();
  const selectedRoomTypeId = Form.useWatch("roomTypeId", form);
  const [availableRoomTypes, setAvailableRoomTypes] = useState<AvailableRoomType[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const today = toLocalDateString(new Date());
  const selectedRoomType = availableRoomTypes.find(
    (roomType) => roomType.roomTypeId === selectedRoomTypeId,
  );

  function resetForm() {
    form.resetFields();
    form.setFieldsValue({
      ...getDefaultDates(),
      adults: 1,
      children: 0,
      petsIncluded: false,
    });
    setAvailableRoomTypes([]);
    setSearchError("");
  }

  function cancel() {
    if (isSaving || isSearching) return;
    resetForm();
    onCancel();
  }

  async function searchAvailability() {
    let values: CreateBookingFormValues;
    try {
      values = await form.validateFields([
        "checkInDate",
        "checkOutDate",
        "adults",
        "children",
        "petsIncluded",
      ]);
    } catch {
      return;
    }

    setIsSearching(true);
    setSearchError("");
    setAvailableRoomTypes([]);
    form.setFieldValue("roomTypeId", undefined);

    try {
      const results = await onSearchAvailability({
        checkInDate: values.checkInDate,
        checkOutDate: values.checkOutDate,
        adults: values.adults,
        children: values.children,
        petsIncluded: values.petsIncluded,
      });
      setAvailableRoomTypes(results);
      if (results.some((roomType) => roomType.roomTypeId === initialRoomTypeId)) {
        form.setFieldValue("roomTypeId", initialRoomTypeId);
      }
      if (results.length === 0) {
        setSearchError("Không có hạng phòng phù hợp trong thời gian đã chọn.");
      }
    } catch (error) {
      setSearchError(
        error instanceof Error ? error.message : "Không thể kiểm tra hạng phòng trống.",
      );
    } finally {
      setIsSearching(false);
    }
  }

  async function submit(values: CreateBookingFormValues) {
    if (values.roomTypeId === undefined) return;
    const quote = availableRoomTypes.find(
      (roomType) => roomType.roomTypeId === values.roomTypeId,
    );
    if (!quote) return;

    const saved = await onCreateBooking(
      {
        ...values,
        roomTypeId: values.roomTypeId,
        guestFullName: values.guestFullName.trim(),
        guestPhoneNumber: values.guestPhoneNumber.trim(),
        guestEmail: values.guestEmail?.trim() || null,
        specialRequests: values.specialRequests?.trim() || null,
        expectedTotalAmount: quote.totalPrice,
        expectedPriceBreakdown: quote.priceBreakdown,
      },
      (updatedQuote) => {
        setAvailableRoomTypes((current) => [
          ...current.filter((roomType) => roomType.roomTypeId !== updatedQuote.roomTypeId),
          updatedQuote,
        ]);
        form.setFieldValue("roomTypeId", updatedQuote.roomTypeId);
      },
    );

    if (saved) {
      resetForm();
      onCancel();
    }
  }

  function invalidateAvailability(changedValues: Partial<CreateBookingFormValues>) {
    if (
      "checkInDate" in changedValues
      || "checkOutDate" in changedValues
      || "adults" in changedValues
      || "children" in changedValues
      || "petsIncluded" in changedValues
    ) {
      setAvailableRoomTypes([]);
      setSearchError("");
      form.setFieldValue("roomTypeId", undefined);
    }
  }

  return (
    <Drawer
      title={
        initialRoomNumber
          ? `Tạo đặt phòng cho phòng ${initialRoomNumber}`
          : "Tạo đặt phòng tại quầy"
      }
      width={720}
      open={open}
      onClose={cancel}
      styles={{ body: { paddingBottom: 24 } }}
      extra={
        <Space>
          <Button onClick={cancel} disabled={isSaving || isSearching}>
            Hủy
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            form="create-booking-form"
            loading={isSaving}
            disabled={isSearching || availableRoomTypes.length === 0}
          >
            Tạo đặt phòng
          </Button>
        </Space>
      }
      destroyOnHidden
    >
      {errorMessage && !priceChangeQuote ? (
        <Alert type="error" showIcon title={errorMessage} style={{ marginBottom: 16 }} />
      ) : null}
      {priceChangeQuote ? (
        <Alert
          type="warning"
          showIcon
          title="Giá phòng vừa thay đổi"
          description={
            <div>
              <p>{errorMessage || "Hãy kiểm tra giá mới rồi xác nhận lại."}</p>
              <strong>
                Tổng {priceChangeQuote.nights} đêm:{" "}
                {priceChangeQuote.totalPrice.toLocaleString("vi-VN")} ₫
              </strong>
              <ul>
                {priceChangeQuote.priceBreakdown.map((item) => (
                  <li key={`${item.seasonName}:${item.pricePerNight}`}>
                    {item.seasonName}: {item.nights} đêm ×{" "}
                    {item.pricePerNight.toLocaleString("vi-VN")} ₫
                  </li>
                ))}
              </ul>
              <p>Nhấn “Tạo đặt phòng” lần nữa để xác nhận mức giá mới.</p>
            </div>
          }
          style={{ marginBottom: 16 }}
        />
      ) : null}
      {searchError ? (
        <Alert type="warning" showIcon title={searchError} style={{ marginBottom: 16 }} />
      ) : null}
      <CreateBookingFields
        form={form}
        today={today}
        initialDates={getDefaultDates()}
        availableRoomTypes={availableRoomTypes}
        isSearching={isSearching}
        onSearchAvailability={() => void searchAvailability()}
        onFinish={(values) => void submit(values)}
        onValuesChange={invalidateAvailability}
      />
      {selectedRoomType ? (
        <Card size="small" title={`Giá dự kiến · ${selectedRoomType.nights} đêm`} style={{ marginTop: 16 }}>
          <Space direction="vertical" size={4}>
            {selectedRoomType.priceBreakdown.map((item) => (
              <span key={`${item.seasonName}:${item.pricePerNight}`}>
                {item.seasonName}: {item.nights} đêm ×{" "}
                {item.pricePerNight.toLocaleString("vi-VN")} ₫
              </span>
            ))}
            <strong>
              Tổng tiền: {selectedRoomType.totalPrice.toLocaleString("vi-VN")} ₫
            </strong>
          </Space>
        </Card>
      ) : null}
    </Drawer>
  );
}
