# Full Stack Learning Management System (LMS)

A secure, role-based Learning Management System built with Django REST Framework and React.

## Project Overview

This LMS supports three user roles — Admin, Instructor, and Student — each with their own dashboard, permissions, and features. The backend exposes a JWT-secured REST API consumed by a React frontend.

### Authentication
- User Registration and Login
- JWT Token generation, encoding, decoding
- Token refresh and blacklist on logout
- Forgot Password and Reset Password via token verification
- Secure password hashing

