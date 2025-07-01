import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Badge } from 'react-bootstrap';
import { 
  FaWarehouse, FaHome, FaBuilding, FaBook, FaUser, 
  FaEdit, FaPhone, FaEnvelope, FaUserTie, FaFilePdf, 
  FaVideo, FaFileAlt, FaProjectDiagram, 
  FaBell, FaCalendarAlt, FaListAlt, FaBug, FaComments,
  FaEye, FaDownload, FaLock
} from 'react-icons/fa';
import { motion } from 'framer-motion';
import styles from './ProfilePage.module.css';

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState('personal');
  const [isEditing, setIsEditing] = useState(false);
  
  const [profileData, setProfileData] = useState({
    name: 'Emre Turan',
    role: 'Admin',
    email: 'emre@libal.com',
    phone: '+90 555 123 4567',
    department: 'Management',
    location: 'Istanbul, Turkey',
    bio: 'Experienced administrator with expertise in industrial automation and manufacturing processes.',
    recentActivities: [
      { id: 1, action: 'Updated order #1234', time: '2 hours ago', icon: <FaFileAlt /> },
      { id: 2, action: 'Reviewed production plan', time: '5 hours ago', icon: <FaProjectDiagram /> },
      { id: 3, action: 'Approved inventory request', time: 'Yesterday', icon: <FaWarehouse /> },
    ]
  });

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.4 }
    }
  };

  const handleSave = () => {
    setIsEditing(false);
    // Add save logic here
  };

  return (
    <motion.div 
      className={styles.pageWrapper}
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <Container fluid className="p-0">
        <Row className="mb-4">
          <Col>
            <Card className={styles.profileHeader}>
              <Card.Body>
                <Row>
                  <Col md={3} className="text-center">
                    <div className={styles.avatarContainer}>
                      <img 
                        src="https://via.placeholder.com/150" 
                        alt="Profile" 
                        className={styles.profileAvatar} 
                      />
                      {!isEditing ? (
                        <Button 
                          variant="primary" 
                          size="sm" 
                          className={styles.editButton}
                          onClick={() => setIsEditing(true)}
                        >
                          <FaEdit /> Edit Profile
                        </Button>
                      ) : (
                        <Button 
                          variant="primary" 
                          size="sm" 
                          className={styles.editButton}
                          onClick={handleSave}
                        >
                          Save Changes
                        </Button>
                      )}
                    </div>
                  </Col>
                  <Col md={9}>
                    <div className={styles.profileInfo}>
                      <h2>{profileData.name}</h2>
                      <Badge bg="primary" className="mb-2">{profileData.role}</Badge>
                      <p className={styles.bioText}>{profileData.bio}</p>
                      <div className={styles.contactInfo}>
                        <span><FaEnvelope /> {profileData.email}</span>
                        <span><FaPhone /> {profileData.phone}</span>
                        <span><FaBuilding /> {profileData.department}</span>
                        <span><FaHome /> {profileData.location}</span>
                      </div>
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Row>
          <Col md={8}>
            <Card className={styles.contentCard}>
              <Card.Header className="p-0">
                <div className={styles.tabContainer}>
                  <Button 
                    variant={activeTab === 'personal' ? 'primary' : 'light'}
                    onClick={() => setActiveTab('personal')}
                  >
                    <FaUser /> Personal Info
                  </Button>
                  <Button 
                    variant={activeTab === 'activity' ? 'primary' : 'light'}
                    onClick={() => setActiveTab('activity')}
                  >
                    <FaListAlt /> Activity
                  </Button>
                  <Button 
                    variant={activeTab === 'settings' ? 'primary' : 'light'}
                    onClick={() => setActiveTab('settings')}
                  >
                    <FaLock /> Settings
                  </Button>
                </div>
              </Card.Header>
              <Card.Body>
                {activeTab === 'personal' && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Form>
                      <Form.Group className="mb-3">
                        <Form.Label>Full Name</Form.Label>
                        <Form.Control 
                          type="text" 
                          value={profileData.name} 
                          disabled={!isEditing}
                        />
                      </Form.Group>
                      <Form.Group className="mb-3">
                        <Form.Label>Email</Form.Label>
                        <Form.Control 
                          type="email" 
                          value={profileData.email} 
                          disabled={!isEditing}
                        />
                      </Form.Group>
                      <Form.Group className="mb-3">
                        <Form.Label>Phone</Form.Label>
                        <Form.Control 
                          type="text" 
                          value={profileData.phone} 
                          disabled={!isEditing}
                        />
                      </Form.Group>
                      <Form.Group className="mb-3">
                        <Form.Label>Bio</Form.Label>
                        <Form.Control 
                          as="textarea" 
                          rows={3} 
                          value={profileData.bio}
                          disabled={!isEditing}
                        />
                      </Form.Group>
                    </Form>
                  </motion.div>
                )}

                {activeTab === 'activity' && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className={styles.activityFeed}>
                      {profileData.recentActivities.map(activity => (
                        <div key={activity.id} className={styles.activityItem}>
                          <div className={styles.activityIcon}>
                            {activity.icon}
                          </div>
                          <div className={styles.activityContent}>
                            <p>{activity.action}</p>
                            <small>{activity.time}</small>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeTab === 'settings' && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Form>
                      <Form.Group className="mb-4">
                        <Form.Label>Language</Form.Label>
                        <Form.Select>
                          <option>English</option>
                          <option>Turkish</option>
                        </Form.Select>
                      </Form.Group>
                      <Form.Group className="mb-4">
                        <Form.Label>Notifications</Form.Label>
                        <div className="d-flex flex-column gap-2">
                          <Form.Check 
                            type="switch"
                            id="email-notifications"
                            label="Email Notifications"
                            defaultChecked
                          />
                          <Form.Check 
                            type="switch"
                            id="system-notifications"
                            label="System Notifications"
                            defaultChecked
                          />
                        </div>
                      </Form.Group>
                      <Button variant="outline-primary">
                        <FaLock /> Change Password
                      </Button>
                    </Form>
                  </motion.div>
                )}
              </Card.Body>
            </Card>
          </Col>

          <Col md={4}>
            <Card className={styles.statsCard}>
              <Card.Body>
                <h5>Quick Stats</h5>
                <div className={styles.statItem}>
                  <FaProjectDiagram />
                  <div>
                    <h6>Active Projects</h6>
                    <span>12</span>
                  </div>
                </div>
                <div className={styles.statItem}>
                  <FaListAlt />
                  <div>
                    <h6>Tasks Completed</h6>
                    <span>156</span>
                  </div>
                </div>
                <div className={styles.statItem}>
                  <FaBug />
                  <div>
                    <h6>Issues Resolved</h6>
                    <span>23</span>
                  </div>
                </div>
              </Card.Body>
            </Card>

            <Card className={`${styles.documentsCard} mt-4`}>
              <Card.Body>
                <h5>Recent Documents</h5>
                <div className={styles.documentItem}>
                  <FaFilePdf />
                  <span>Q4 Report.pdf</span>
                  <Button variant="link" size="sm">
                    <FaDownload />
                  </Button>
                </div>
                <div className={styles.documentItem}>
                  <FaFileAlt />
                  <span>Project Plan.docx</span>
                  <Button variant="link" size="sm">
                    <FaDownload />
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </motion.div>
  );
};

export default ProfilePage;