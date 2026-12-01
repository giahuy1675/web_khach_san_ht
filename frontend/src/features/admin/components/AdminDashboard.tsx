import Link from "next/link";
import styles from "./AdminDashboard.module.css";

const adminModules = [
  {
    href: "/admin/tien-nghi",
    number: "03",
    title: "Tiện nghi",
    description: "Quản lý danh mục tiện nghi và gán cho hạng phòng.",
  },
  {
    href: "/admin/dat-phong",
    number: "04",
    title: "Đặt phòng",
    description: "Theo dõi yêu cầu đặt phòng và phân phòng.",
  },
  {
    href: "/admin/nhan-vien",
    number: "05",
    title: "Nhân viên",
    description: "Xem nhân viên lễ tân và tạo tài khoản mới.",
  },
];

export default function AdminDashboard() {
  return (
    <>
      <div className={styles.sectionHeading}>
        <h2>Phân hệ quản lý</h2>
      </div>

      <div className={styles.moduleGrid}>
        <Link className={styles.moduleCard} href="/admin/hang-phong">
          <span className={styles.moduleNumber}>01</span>
          <h3>Hạng phòng</h3>
          <p>Quản lý giá, sức chứa, tiện nghi và trạng thái kinh doanh.</p>
          <span className={styles.moduleAction}>Mở phân hệ</span>
        </Link>
        <Link className={styles.moduleCard} href="/admin/phong">
          <span className={styles.moduleNumber}>02</span>
          <h3>Phòng</h3>
          <p>Quản lý số phòng, tầng và trạng thái vận hành.</p>
          <span className={styles.moduleAction}>Mở phân hệ</span>
        </Link>
        {adminModules.map((module) => (
          <Link className={styles.moduleCard} href={module.href} key={module.number}>
            <span className={styles.moduleNumber}>{module.number}</span>
            <h3>{module.title}</h3>
            <p>{module.description}</p>
            <span className={styles.moduleAction}>Mở phân hệ</span>
          </Link>
        ))}
      </div>
    </>
  );
}
