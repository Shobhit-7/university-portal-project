import { 
  users, students, faculty, courses, enrollments, assignments, submissions,
  leaveApplications, roomTransferRequests, complaints, documentRequests,
  type User, type InsertUser, type Student, type InsertStudent, 
  type Faculty, type InsertFaculty, type Course, type InsertCourse,
  type Enrollment, type InsertEnrollment, type Assignment, type InsertAssignment,
  type Submission, type InsertSubmission, type LeaveApplication, type InsertLeaveApplication,
  type RoomTransferRequest, type InsertRoomTransferRequest, type Complaint, type InsertComplaint,
  type DocumentRequest, type InsertDocumentRequest
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc } from "drizzle-orm";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Student management
  getStudent(id: string): Promise<Student | undefined>;
  getStudentByUserId(userId: string): Promise<Student | undefined>;
  createStudent(student: InsertStudent): Promise<Student>;
  updateStudent(id: string, student: Partial<Student>): Promise<Student | undefined>;
  
  // Faculty management
  getFaculty(id: string): Promise<Faculty | undefined>;
  getFacultyByUserId(userId: string): Promise<Faculty | undefined>;
  createFaculty(faculty: InsertFaculty): Promise<Faculty>;
  
  // Course management
  getCourse(id: string): Promise<Course | undefined>;
  getCoursesByFacultyId(facultyId: string): Promise<Course[]>;
  getAllCourses(): Promise<Course[]>;
  createCourse(course: InsertCourse): Promise<Course>;
  
  // Enrollment management
  getStudentEnrollments(studentId: string): Promise<Enrollment[]>;
  createEnrollment(enrollment: InsertEnrollment): Promise<Enrollment>;
  
  // Assignment management
  getAssignmentsByCourseId(courseId: string): Promise<Assignment[]>;
  createAssignment(assignment: InsertAssignment): Promise<Assignment>;
  
  // Submission management
  getSubmissionsByStudentId(studentId: string): Promise<Submission[]>;
  getSubmissionsByAssignmentId(assignmentId: string): Promise<Submission[]>;
  createSubmission(submission: InsertSubmission): Promise<Submission>;
  updateSubmission(id: string, submission: Partial<Submission>): Promise<Submission | undefined>;
  
  // Leave application management
  getLeaveApplicationsByStudentId(studentId: string): Promise<LeaveApplication[]>;
  getPendingLeaveApplications(): Promise<LeaveApplication[]>;
  createLeaveApplication(application: InsertLeaveApplication): Promise<LeaveApplication>;
  updateLeaveApplication(id: string, application: Partial<LeaveApplication>): Promise<LeaveApplication | undefined>;
  
  // Room transfer management
  getRoomTransferRequestsByStudentId(studentId: string): Promise<RoomTransferRequest[]>;
  getPendingRoomTransferRequests(): Promise<RoomTransferRequest[]>;
  createRoomTransferRequest(request: InsertRoomTransferRequest): Promise<RoomTransferRequest>;
  updateRoomTransferRequest(id: string, request: Partial<RoomTransferRequest>): Promise<RoomTransferRequest | undefined>;
  
  // Complaint management
  getComplaintsByStudentId(studentId: string): Promise<Complaint[]>;
  getActiveComplaints(): Promise<Complaint[]>;
  createComplaint(complaint: InsertComplaint): Promise<Complaint>;
  updateComplaint(id: string, complaint: Partial<Complaint>): Promise<Complaint | undefined>;
  
  // Document request management
  getDocumentRequestsByStudentId(studentId: string): Promise<DocumentRequest[]>;
  getPendingDocumentRequests(): Promise<DocumentRequest[]>;
  createDocumentRequest(request: InsertDocumentRequest): Promise<DocumentRequest>;
  updateDocumentRequest(id: string, request: Partial<DocumentRequest>): Promise<DocumentRequest | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User management
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Student management
  async getStudent(id: string): Promise<Student | undefined> {
    const [student] = await db.select().from(students).where(eq(students.id, id));
    return student || undefined;
  }

  async getStudentByUserId(userId: string): Promise<Student | undefined> {
    const [student] = await db.select().from(students).where(eq(students.userId, userId));
    return student || undefined;
  }

  async createStudent(insertStudent: InsertStudent): Promise<Student> {
    const [student] = await db.insert(students).values(insertStudent).returning();
    return student;
  }

  async updateStudent(id: string, studentUpdate: Partial<Student>): Promise<Student | undefined> {
    const [student] = await db.update(students).set(studentUpdate).where(eq(students.id, id)).returning();
    return student || undefined;
  }

  // Faculty management
  async getFaculty(id: string): Promise<Faculty | undefined> {
    const [facultyMember] = await db.select().from(faculty).where(eq(faculty.id, id));
    return facultyMember || undefined;
  }

  async getFacultyByUserId(userId: string): Promise<Faculty | undefined> {
    const [facultyMember] = await db.select().from(faculty).where(eq(faculty.userId, userId));
    return facultyMember || undefined;
  }

  async createFaculty(insertFaculty: InsertFaculty): Promise<Faculty> {
    const [facultyMember] = await db.insert(faculty).values(insertFaculty).returning();
    return facultyMember;
  }

  // Course management
  async getCourse(id: string): Promise<Course | undefined> {
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    return course || undefined;
  }

  async getCoursesByFacultyId(facultyId: string): Promise<Course[]> {
    return await db.select().from(courses).where(eq(courses.facultyId, facultyId));
  }

  async getAllCourses(): Promise<Course[]> {
    return await db.select().from(courses).orderBy(asc(courses.courseName));
  }

  async createCourse(insertCourse: InsertCourse): Promise<Course> {
    const [course] = await db.insert(courses).values(insertCourse).returning();
    return course;
  }

  // Enrollment management
  async getStudentEnrollments(studentId: string): Promise<Enrollment[]> {
    return await db.select().from(enrollments).where(eq(enrollments.studentId, studentId));
  }

  async createEnrollment(insertEnrollment: InsertEnrollment): Promise<Enrollment> {
    const [enrollment] = await db.insert(enrollments).values(insertEnrollment).returning();
    return enrollment;
  }

  // Assignment management
  async getAssignmentsByCourseId(courseId: string): Promise<Assignment[]> {
    return await db.select().from(assignments).where(eq(assignments.courseId, courseId)).orderBy(desc(assignments.dueDate));
  }

  async createAssignment(insertAssignment: InsertAssignment): Promise<Assignment> {
    const [assignment] = await db.insert(assignments).values(insertAssignment).returning();
    return assignment;
  }

  // Submission management
  async getSubmissionsByStudentId(studentId: string): Promise<Submission[]> {
    return await db.select().from(submissions).where(eq(submissions.studentId, studentId)).orderBy(desc(submissions.submittedAt));
  }

  async getSubmissionsByAssignmentId(assignmentId: string): Promise<Submission[]> {
    return await db.select().from(submissions).where(eq(submissions.assignmentId, assignmentId));
  }

  async createSubmission(insertSubmission: InsertSubmission): Promise<Submission> {
    const [submission] = await db.insert(submissions).values(insertSubmission).returning();
    return submission;
  }

  async updateSubmission(id: string, submissionUpdate: Partial<Submission>): Promise<Submission | undefined> {
    const [submission] = await db.update(submissions).set(submissionUpdate).where(eq(submissions.id, id)).returning();
    return submission || undefined;
  }

  // Leave application management
  async getLeaveApplicationsByStudentId(studentId: string): Promise<LeaveApplication[]> {
    return await db.select().from(leaveApplications).where(eq(leaveApplications.studentId, studentId)).orderBy(desc(leaveApplications.appliedAt));
  }

  async getPendingLeaveApplications(): Promise<LeaveApplication[]> {
    return await db.select().from(leaveApplications).where(eq(leaveApplications.status, "pending")).orderBy(desc(leaveApplications.appliedAt));
  }

  async createLeaveApplication(insertApplication: InsertLeaveApplication): Promise<LeaveApplication> {
    const [application] = await db.insert(leaveApplications).values(insertApplication).returning();
    return application;
  }

  async updateLeaveApplication(id: string, applicationUpdate: Partial<LeaveApplication>): Promise<LeaveApplication | undefined> {
    const [application] = await db.update(leaveApplications).set(applicationUpdate).where(eq(leaveApplications.id, id)).returning();
    return application || undefined;
  }

  // Room transfer management
  async getRoomTransferRequestsByStudentId(studentId: string): Promise<RoomTransferRequest[]> {
    return await db.select().from(roomTransferRequests).where(eq(roomTransferRequests.studentId, studentId)).orderBy(desc(roomTransferRequests.requestedAt));
  }

  async getPendingRoomTransferRequests(): Promise<RoomTransferRequest[]> {
    return await db.select().from(roomTransferRequests).where(eq(roomTransferRequests.status, "pending")).orderBy(desc(roomTransferRequests.requestedAt));
  }

  async createRoomTransferRequest(insertRequest: InsertRoomTransferRequest): Promise<RoomTransferRequest> {
    const [request] = await db.insert(roomTransferRequests).values(insertRequest).returning();
    return request;
  }

  async updateRoomTransferRequest(id: string, requestUpdate: Partial<RoomTransferRequest>): Promise<RoomTransferRequest | undefined> {
    const [request] = await db.update(roomTransferRequests).set(requestUpdate).where(eq(roomTransferRequests.id, id)).returning();
    return request || undefined;
  }

  // Complaint management
  async getComplaintsByStudentId(studentId: string): Promise<Complaint[]> {
    return await db.select().from(complaints).where(eq(complaints.studentId, studentId)).orderBy(desc(complaints.createdAt));
  }

  async getActiveComplaints(): Promise<Complaint[]> {
    return await db.select().from(complaints).where(eq(complaints.status, "open")).orderBy(desc(complaints.createdAt));
  }

  async createComplaint(insertComplaint: InsertComplaint): Promise<Complaint> {
    const [complaint] = await db.insert(complaints).values(insertComplaint).returning();
    return complaint;
  }

  async updateComplaint(id: string, complaintUpdate: Partial<Complaint>): Promise<Complaint | undefined> {
    const [complaint] = await db.update(complaints).set(complaintUpdate).where(eq(complaints.id, id)).returning();
    return complaint || undefined;
  }

  // Document request management
  async getDocumentRequestsByStudentId(studentId: string): Promise<DocumentRequest[]> {
    return await db.select().from(documentRequests).where(eq(documentRequests.studentId, studentId)).orderBy(desc(documentRequests.requestedAt));
  }

  async getPendingDocumentRequests(): Promise<DocumentRequest[]> {
    return await db.select().from(documentRequests).where(eq(documentRequests.status, "pending")).orderBy(desc(documentRequests.requestedAt));
  }

  async createDocumentRequest(insertRequest: InsertDocumentRequest): Promise<DocumentRequest> {
    const [request] = await db.insert(documentRequests).values(insertRequest).returning();
    return request;
  }

  async updateDocumentRequest(id: string, requestUpdate: Partial<DocumentRequest>): Promise<DocumentRequest | undefined> {
    const [request] = await db.update(documentRequests).set(requestUpdate).where(eq(documentRequests.id, id)).returning();
    return request || undefined;
  }
}

export const storage = new DatabaseStorage();
