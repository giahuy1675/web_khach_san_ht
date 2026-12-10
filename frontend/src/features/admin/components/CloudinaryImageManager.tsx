"use client";

import { useRef, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Dropdown,
  Image,
  Input,
  Popconfirm,
  Row,
  Spin,
  Tag,
  Typography,
} from "antd";
import {
  DeleteOutlined,
  MoreOutlined,
  StarFilled,
  StarOutlined,
  SwapOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import useAppNotification from "@/shared/hooks/useAppNotification";
import useCloudinaryOwnerImages from "../hooks/useCloudinaryOwnerImages";
import type { ImageOwnerType } from "../services/cloudinaryImagesService";
import styles from "./CloudinaryImagesManagement.module.css";

type CloudinaryImageManagerProps = {
  ownerType: ImageOwnerType;
  ownerId: number | null;
  title: string;
};

export default function CloudinaryImageManager({
  ownerType,
  ownerId,
  title,
}: CloudinaryImageManagerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [replacingImageId, setReplacingImageId] = useState<number | null>(null);
  const [deletingImageId, setDeletingImageId] = useState<number | null>(null);
  const notification = useAppNotification();
  const {
    images,
    error,
    altText,
    setAltText,
    isLoading,
    isMutating,
    uploadFiles,
    setPrimaryImage,
    replaceImage,
    removeImage,
    retry,
  } = useCloudinaryOwnerImages(ownerType, ownerId);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    const imageId = replacingImageId;
    event.target.value = "";
    if (files.length === 0) return;

    const invalidFile = files.find((file) => !isValidImage(file));
    if (invalidFile) {
      notification.error("Chỉ chấp nhận ảnh JPG, PNG hoặc WebP, tối đa 10 MB mỗi ảnh.");
      return;
    }

    if (imageId !== null) {
      setReplacingImageId(null);
      void replaceImage(imageId, files[0]);
    } else {
      void uploadFiles(files);
    }
  }

  return (
    <section className={styles.page} aria-label={title}>
      <Card title={title}>
        <Typography.Paragraph type="secondary">
          Ảnh đầu tiên là ảnh chính. Bạn có thể đặt ảnh bất kỳ làm ảnh chính hoặc thay ảnh ngay tại vị trí của nó. Mỗi ảnh tối đa 10 MB.
        </Typography.Paragraph>
        <div className={styles.uploadControls}>
          <Input
            maxLength={300}
            placeholder="Mô tả ảnh (không bắt buộc)"
            value={altText}
            onChange={(event) => setAltText(event.target.value)}
          />
          <input
            ref={fileInputRef}
            accept="image/jpeg,image/png,image/webp"
            hidden
            multiple
            type="file"
            onChange={handleFileChange}
          />
          <Button
            type="primary"
            icon={<UploadOutlined />}
            loading={isMutating}
            disabled={isMutating}
            onClick={() => {
              setReplacingImageId(null);
              if (fileInputRef.current) {
                fileInputRef.current.multiple = true;
                fileInputRef.current.click();
              }
            }}
          >
            Chọn ảnh tải lên
          </Button>
        </div>
      </Card>

      <Spin spinning={isLoading}>
        {error ? (
          <Alert
            type="error"
            showIcon
            title="Không thể tải danh sách ảnh"
            description={error}
            action={<Button onClick={retry}>Thử lại</Button>}
          />
        ) : images.length === 0 && !isLoading ? (
          <Card><Empty description="Chưa có ảnh cho mục này." /></Card>
        ) : (
          <Row gutter={[16, 16]}>
            {images.map((image, index) => (
              <Col key={image.id} xs={24} sm={12} lg={8} xl={6}>
                <Card
                  cover={
                    <Image
                      alt={image.altText ?? "Ảnh khách sạn"}
                      className={styles.image}
                      src={image.secureUrl}
                      preview
                    />
                  }
                  actions={[
                    <Popconfirm
                      key="image-actions"
                      title="Xóa ảnh này khỏi Cloudinary?"
                      description="Ảnh sẽ bị xóa vĩnh viễn khỏi Cloudinary."
                      okText="Xóa"
                      cancelText="Hủy"
                      open={deletingImageId === image.id}
                      onOpenChange={(open) => {
                        if (!open) setDeletingImageId(null);
                      }}
                      onConfirm={() => {
                        setDeletingImageId(null);
                        void removeImage(image.id);
                      }}
                      onCancel={() => setDeletingImageId(null)}
                      okButtonProps={{ loading: isMutating, disabled: isMutating }}
                    >
                      <Dropdown
                        trigger={["click"]}
                        disabled={isMutating}
                        menu={{
                          items: [
                            {
                              key: "primary",
                              label: "Đặt làm ảnh chính",
                              icon: <StarOutlined />,
                              disabled: index === 0,
                            },
                            {
                              key: "replace",
                              label: "Thay ảnh tại vị trí này",
                              icon: <SwapOutlined />,
                            },
                            { type: "divider" },
                            {
                              key: "delete",
                              label: "Xóa ảnh",
                              icon: <DeleteOutlined />,
                              danger: true,
                            },
                          ],
                          onClick: ({ key }) => {
                            if (key === "primary") {
                              void setPrimaryImage(image.id);
                            } else if (key === "replace") {
                              setReplacingImageId(image.id);
                              if (fileInputRef.current) {
                                fileInputRef.current.value = "";
                                fileInputRef.current.multiple = false;
                                fileInputRef.current.click();
                              }
                            } else if (key === "delete") {
                              setDeletingImageId(image.id);
                            }
                          },
                        }}
                      >
                        <Button
                          type="text"
                          icon={<MoreOutlined />}
                          aria-label={`Thao tác ảnh ${index + 1}`}
                        >
                          Thao tác
                        </Button>
                      </Dropdown>
                    </Popconfirm>,
                  ]}
                >
                  <Card.Meta
                    title={
                      <>
                        Ảnh {index + 1}
                        {index === 0 ? (
                          <Tag color="gold" icon={<StarFilled />} style={{ marginInlineStart: 8 }}>
                            Ảnh chính
                          </Tag>
                        ) : null}
                        {image.altText ? ` · ${image.altText}` : ""}
                      </>
                    }
                    description={image.publicId}
                  />
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Spin>
    </section>
  );
}

function isValidImage(file: File): boolean {
  return ["image/jpeg", "image/png", "image/webp"].includes(file.type)
    && file.size <= 10 * 1024 * 1024;
}
