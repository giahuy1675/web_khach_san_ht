"use client";

import React, { useState } from "react";
import { InputNumber, Pagination, Table } from "antd";
import type { PaginationProps, TableProps } from "antd";
import type { CSSProperties } from "react";
import styles from "./AdminTable.module.css";

type SizeChangerComponent = Required<NonNullable<PaginationProps["components"]>>["sizeChanger"];
type GetProps<T> = T extends React.ComponentType<infer Props> ? Props : never;

const PageSizeChanger = (props: GetProps<SizeChangerComponent>) => {
  const { disabled, value, onChange, className } = props;

  return (
    <InputNumber
      aria-label="Page Size"
      className={className}
      disabled={disabled}
      min={1}
      precision={0}
      style={{ width: 100 }}
      value={value}
      onChange={(nextValue) => {
        if (nextValue !== null) {
          onChange(nextValue);
        }
      }}
    />
  );
};

type AdminTableProps<RecordType extends object> = Omit<
  TableProps<RecordType>,
  "dataSource" | "pagination"
> & {
  dataSource: RecordType[];
  serverPagination?: {
    current: number;
    pageSize: number;
    total: number;
    onChange: (page: number, pageSize: number) => void;
  };
};

export default function AdminTable<RecordType extends object>({
  dataSource,
  serverPagination,
  ...tableProps
}: AdminTableProps<RecordType>) {
  const [current, setCurrent] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const pageCount = Math.max(1, Math.ceil(dataSource.length / pageSize));
  const safeCurrent = serverPagination ? serverPagination.current : Math.min(current, pageCount);
  const activePageSize = serverPagination ? serverPagination.pageSize : pageSize;
  const pageData = serverPagination
    ? dataSource
    : dataSource.slice((safeCurrent - 1) * activePageSize, safeCurrent * activePageSize);

  const paginationStyle: CSSProperties = {
    display: "flex",
    justifyContent: "flex-end",
    padding: "16px 24px",
  };

  return (
    <>
      <Table<RecordType>
        {...tableProps}
        dataSource={pageData}
        pagination={false}
      />
      <div className={styles.pagination}>
        <Pagination
          current={safeCurrent}
          pageSize={activePageSize}
          total={serverPagination?.total ?? dataSource.length}
          showSizeChanger
          components={{ sizeChanger: PageSizeChanger }}
          onChange={(nextCurrent, nextPageSize) => {
            if (serverPagination) {
              serverPagination.onChange(nextCurrent, nextPageSize);
            } else {
              setCurrent(nextCurrent);
              setPageSize(nextPageSize);
            }
          }}
          style={paginationStyle}
        />
      </div>
    </>
  );
}
