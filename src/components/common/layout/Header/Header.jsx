import { Container, Nav, Navbar, Button } from "react-bootstrap";
import { MdSchool, MdMenu, MdShoppingCart, MdPerson, MdNotifications, MdChat } from "react-icons/md";
import { Link } from "react-router-dom";
import { useAuth } from "../../../../hooks/useAuth";
import styles from "./Header.module.css";

export default function Header({ links }) {
    const { user, logoutUser, token } = useAuth();
    const FirstName = localStorage.getItem("FirstName") || (user && user.name);

    const navLinks = links || [
        { label: "Home", path: "/" },
        { label: "Marketplace", path: "/marketplace" },
        { label: "About Us", path: "/aboutus" },
    ];

    return (
        <Navbar expand="lg" className={`${styles.navbar} ${styles.glassEffect}`}>
            <Container fluid className={styles.container}>
                <Navbar.Brand as={Link} to="/" className={styles.brand}>
                    <div className={styles.logoWrapper}>
                        <MdSchool size={32} className={styles.logoIcon} />
                        <span className={styles.brandText}>Eagrely</span>
                    </div>
                </Navbar.Brand>

                <Navbar.Toggle aria-controls="main-navbar" className={styles.navbarToggler}>
                    <MdMenu className={styles.menuIcon} />
                </Navbar.Toggle>

                <Navbar.Collapse id="main-navbar" className={styles.navbarCollapse}>
                    <Nav className={styles.navCenter}>
                        {navLinks.map(link => (
                            <Nav.Link
                                as={Link}
                                to={link.path}
                                key={link.path}
                                className={styles.navLink}
                            >
                                {link.label}
                            </Nav.Link>
                        ))}
                    </Nav>

                    <div className={styles.navActions}>
                        {token ? (
                            <div className={styles.authenticatedActions}>
                                <Nav.Link as={Link} to="/dashboard" className={styles.iconLink}>
                                    <MdShoppingCart size={20} />
                                    <span>My Ads</span>
                                </Nav.Link>

                                {/* Notifications */}
                                <button className={styles.iconButton} title="Notifications">
                                    <MdNotifications size={20} />
                                    <span className={styles.notificationBadge}>3</span>
                                </button>

                                {/* Chat */}
                                <button className={styles.iconButton} title="Messages">
                                    <MdChat size={20} />
                                    <span className={styles.notificationBadge}>5</span>
                                </button>

                                <div className={styles.userMenu}>
                                    <div className={styles.userInfo}>
                                        <MdPerson size={20} className={styles.userIcon} />
                                        <span className={styles.userName}>{FirstName}</span>
                                    </div>
                                    <div className={styles.userDropdown}>
                                        <Link to="/dashboard/profile" className={styles.dropdownItem}>
                                            Profile
                                        </Link>
                                        <Link to="/dashboard" className={styles.dropdownItem}>
                                            Dashboard
                                        </Link>
                                        <button
                                            className={styles.dropdownItem}
                                            onClick={logoutUser}
                                        >
                                            Logout
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className={styles.guestActions}>
                                <Nav.Link as={Link} to="/login" className={styles.navLink}>
                                    Log in
                                </Nav.Link>
                                <Button as={Link} to="/register" className={styles.ctaButton}>
                                    Get Started
                                </Button>
                            </div>
                        )}
                    </div>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
}
