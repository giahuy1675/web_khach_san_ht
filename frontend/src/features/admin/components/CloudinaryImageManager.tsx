"use client";

import { useRef } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Image,
  Input,
  Popconfirm,
  Row,
  Spin,
  Typography,
} from "antd";
import { DeleteOutlined, UploadOutlined } from "@ant-design/icons";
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
  const notification = useAppNotification();
  const {
    images,
    error,
    altText,
    setAltText,
    isLoading,
    isUploading,
    uploadFiles,
    removeImage,
    retry,
  } = useCloudinaryOwnerImages(ownerType, ownerId);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;

    const invalidFile = files.find((file) =>
      !["image/jpeg", "image/png", "image/webp"].includes(file.type)
      || file.size > 10 * 1024 * 1024
    );
    if (invalidFile) {
      notification.error("Chỉ chấp nhận ảnh JPG, PNG hoặc WebP, tối đa 10 MB mỗi ảnh.");
      return;
    }

    void uploadFiles(files);
  }

  return (
    <section className={styles.page} aria-label={title}>
      <Card title={title}>
        <Typography.Paragraph type="secondary">
          Ảnh được tải lên hoặc xóa ngay, không phụ thuộc nút Lưu/Hủy. Mỗi ảnh tối đa 10 MB.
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
            className={styles.fileInput}
            multiple
            type="file"
            onChange={handleFileChange}
          />
          <Button
            type="primary"
            icon={<UploadOutlined />}
            loading={isUploading}
            onClick={() => fileInputRef.current?.click()}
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
            {images.map((image) => (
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
                      key="delete"
                      title="Xóa ảnh này khỏi Cloudinary?"
                      description="Ảnh sẽ bị xóa vĩnh viễn khỏi Cloudinary."
                      okText="Xóa"
                      cancelText="Hủy"
                      onConfirm={() => removeImage(image.id)}
                    >
                      <Button danger type="text" icon={<DeleteOutlined />}>Xóa ảnh</Button>
                    </Popconfirm>,
                  ]}
                >
                  <Card.Meta
                    title={image.altText || "Chưa có mô tả"}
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
