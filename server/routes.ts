import type { Express } from "express";
import { createServer, type Server } from "http";
import bcrypt from "bcrypt";
import { storage } from "./storage";
import { 
  insertUserSchema, insertStudentSchema, insertFacultySchema, 
  insertLeaveApplicationSchema, insertRoomTransferRequestSchema,
  insertComplaintSchema, insertDocumentRequestSchema, insertEnrollmentSchema,
  insertAssignmentSchema, insertSubmissionSchema
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Get additional profile data based on role
      let profileData = null;
      if (user.role === "student") {
        profileData = await storage.getStudentByUserId(user.id);
      } else if (user.role === "faculty") {
        profileData = await storage.getFacultyByUserId(user.id);
      }

      res.json({ 
        user: { ...user, password: undefined }, 
        profile: profileData 
      });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(userData.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const existingEmail = await storage.getUserByEmail(userData.email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword
      });

      res.status(201).json({ user: { ...user, password: undefined } });
    } catch (error) {
      res.status(400).json({ message: "Invalid user data" });
    }
  });

  // Student profile routes
  app.post("/api/students", async (req, res) => {
    try {
      const studentData = insertStudentSchema.parse(req.body);
      const student = await storage.createStudent(studentData);
      res.status(201).json(student);
    } catch (error) {
      res.status(400).json({ message: "Invalid student data" });
    }
  });

  app.get("/api/students/:userId/profile", async (req, res) => {
    try {
      const student = await storage.getStudentByUserId(req.params.userId);
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }
      res.json(student);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Faculty profile routes
  app.post("/api/faculty", async (req, res) => {
    try {
      const facultyData = insertFacultySchema.parse(req.body);
      const facultyMember = await storage.createFaculty(facultyData);
      res.status(201).json(facultyMember);
    } catch (error) {
      res.status(400).json({ message: "Invalid faculty data" });
    }
  });

  // Course routes
  app.get("/api/courses", async (req, res) => {
    try {
      const courses = await storage.getAllCourses();
      res.json(courses);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/faculty/:facultyId/courses", async (req, res) => {
    try {
      const courses = await storage.getCoursesByFacultyId(req.params.facultyId);
      res.json(courses);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Enrollment routes
  app.get("/api/students/:studentId/enrollments", async (req, res) => {
    try {
      const enrollments = await storage.getStudentEnrollments(req.params.studentId);
      res.json(enrollments);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/enrollments", async (req, res) => {
    try {
      const enrollmentData = insertEnrollmentSchema.parse(req.body);
      const enrollment = await storage.createEnrollment(enrollmentData);
      res.status(201).json(enrollment);
    } catch (error) {
      res.status(400).json({ message: "Invalid enrollment data" });
    }
  });

  // Assignment routes
  app.get("/api/courses/:courseId/assignments", async (req, res) => {
    try {
      const assignments = await storage.getAssignmentsByCourseId(req.params.courseId);
      res.json(assignments);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/assignments", async (req, res) => {
    try {
      const assignmentData = insertAssignmentSchema.parse(req.body);
      const assignment = await storage.createAssignment(assignmentData);
      res.status(201).json(assignment);
    } catch (error) {
      res.status(400).json({ message: "Invalid assignment data" });
    }
  });

  // Submission routes
  app.get("/api/students/:studentId/submissions", async (req, res) => {
    try {
      const submissions = await storage.getSubmissionsByStudentId(req.params.studentId);
      res.json(submissions);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/submissions", async (req, res) => {
    try {
      const submissionData = insertSubmissionSchema.parse(req.body);
      const submission = await storage.createSubmission(submissionData);
      res.status(201).json(submission);
    } catch (error) {
      res.status(400).json({ message: "Invalid submission data" });
    }
  });

  // Leave application routes
  app.get("/api/students/:studentId/leave-applications", async (req, res) => {
    try {
      const applications = await storage.getLeaveApplicationsByStudentId(req.params.studentId);
      res.json(applications);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/admin/leave-applications/pending", async (req, res) => {
    try {
      const applications = await storage.getPendingLeaveApplications();
      res.json(applications);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/leave-applications", async (req, res) => {
    try {
      const applicationData = insertLeaveApplicationSchema.parse(req.body);
      const application = await storage.createLeaveApplication(applicationData);
      res.status(201).json(application);
    } catch (error) {
      res.status(400).json({ message: "Invalid leave application data" });
    }
  });

  app.patch("/api/leave-applications/:id", async (req, res) => {
    try {
      const application = await storage.updateLeaveApplication(req.params.id, req.body);
      if (!application) {
        return res.status(404).json({ message: "Leave application not found" });
      }
      res.json(application);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Room transfer request routes
  app.get("/api/students/:studentId/room-transfer-requests", async (req, res) => {
    try {
      const requests = await storage.getRoomTransferRequestsByStudentId(req.params.studentId);
      res.json(requests);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/admin/room-transfer-requests/pending", async (req, res) => {
    try {
      const requests = await storage.getPendingRoomTransferRequests();
      res.json(requests);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/room-transfer-requests", async (req, res) => {
    try {
      const requestData = insertRoomTransferRequestSchema.parse(req.body);
      const request = await storage.createRoomTransferRequest(requestData);
      res.status(201).json(request);
    } catch (error) {
      res.status(400).json({ message: "Invalid room transfer request data" });
    }
  });

  app.patch("/api/room-transfer-requests/:id", async (req, res) => {
    try {
      const request = await storage.updateRoomTransferRequest(req.params.id, req.body);
      if (!request) {
        return res.status(404).json({ message: "Room transfer request not found" });
      }
      res.json(request);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Complaint routes
  app.get("/api/students/:studentId/complaints", async (req, res) => {
    try {
      const complaints = await storage.getComplaintsByStudentId(req.params.studentId);
      res.json(complaints);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/admin/complaints/active", async (req, res) => {
    try {
      const complaints = await storage.getActiveComplaints();
      res.json(complaints);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/complaints", async (req, res) => {
    try {
      const complaintData = insertComplaintSchema.parse(req.body);
      const complaint = await storage.createComplaint(complaintData);
      res.status(201).json(complaint);
    } catch (error) {
      res.status(400).json({ message: "Invalid complaint data" });
    }
  });

  app.patch("/api/complaints/:id", async (req, res) => {
    try {
      const complaint = await storage.updateComplaint(req.params.id, req.body);
      if (!complaint) {
        return res.status(404).json({ message: "Complaint not found" });
      }
      res.json(complaint);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Document request routes
  app.get("/api/students/:studentId/document-requests", async (req, res) => {
    try {
      const requests = await storage.getDocumentRequestsByStudentId(req.params.studentId);
      res.json(requests);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/admin/document-requests/pending", async (req, res) => {
    try {
      const requests = await storage.getPendingDocumentRequests();
      res.json(requests);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/document-requests", async (req, res) => {
    try {
      const requestData = insertDocumentRequestSchema.parse(req.body);
      const request = await storage.createDocumentRequest(requestData);
      res.status(201).json(request);
    } catch (error) {
      res.status(400).json({ message: "Invalid document request data" });
    }
  });

  app.patch("/api/document-requests/:id", async (req, res) => {
    try {
      const request = await storage.updateDocumentRequest(req.params.id, req.body);
      if (!request) {
        return res.status(404).json({ message: "Document request not found" });
      }
      res.json(request);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
