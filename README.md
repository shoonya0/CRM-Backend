# Mini CRM Backend

A robust Express.js backend for a Mini Customer Relationship Management (CRM) system with JWT authentication, role-based access control (RBAC), and comprehensive CRUD operations.

## 🚀 Features

- **JWT Authentication**: Secure token-based authentication system
- **Role-Based Access Control (RBAC)**: Admin and Sales Representative roles with different permissions
- **RESTful API**: Complete CRUD operations for leads, users, and activities
- **Data Persistence**: JSON file-based storage for simplicity
- **Security**: Password hashing with bcrypt, protected routes with JWT verification
- **CORS Support**: Configured for cross-origin requests

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn package manager

## 🛠️ Installation

1. Clone the repository:

```bash
cd CRM/Backend
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the root directory:

```env
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=5000
NODE_ENV=development
```

4. Start the server:

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`

## 🔐 Default Credentials

The system comes with pre-configured users:

- **Admin Account**:
  - Username: `admin`
  - Password: `password123`
- **Sales Representative Accounts**:
  - Username: `jane_doe`, Password: `password123`
  - Username: `john_smith`, Password: `password123`

## 📚 API Documentation

### Authentication Endpoints

#### Login

- **POST** `/api/auth/login`
- **Body**:

```json
{
  "username": "admin",
  "password": "password123"
}
```

- **Response**: JWT token and user information

#### Verify Token

- **GET** `/api/auth/verify`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: Token validity status and user info

### Lead Management

#### Get All Leads

- **GET** `/api/leads`
- **Headers**: `Authorization: Bearer <token>`
- **Access**: All authenticated users (filtered by role)
- **Response**: List of leads

#### Get Single Lead

- **GET** `/api/leads/:id`
- **Headers**: `Authorization: Bearer <token>`
- **Access**: Admin or assigned sales rep
- **Response**: Lead details

#### Create Lead

- **POST** `/api/leads`
- **Headers**: `Authorization: Bearer <token>`
- **Access**: Admin only
- **Body**:

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "company": "Tech Corp",
  "email": "john@example.com",
  "status": "New",
  "source": "Website",
  "assignedTo": "jane_doe"
}
```

#### Update Lead

- **PUT** `/api/leads/:id`
- **Headers**: `Authorization: Bearer <token>`
- **Access**: Admin or assigned sales rep
- **Body**: Fields to update

#### Delete Lead

- **DELETE** `/api/leads/:id`
- **Headers**: `Authorization: Bearer <token>`
- **Access**: Admin only

### Lead Activities

#### Get Lead Activities

- **GET** `/api/leads/:id/activities`
- **Headers**: `Authorization: Bearer <token>`
- **Access**: Admin or assigned sales rep
- **Response**: List of activities for the lead

#### Create Lead Activity

- **POST** `/api/leads/:id/activities`
- **Headers**: `Authorization: Bearer <token>`
- **Access**: Admin or assigned sales rep
- **Body**:

```json
{
  "activityType": "Call",
  "notes": "Discussed pricing options"
}
```

### User Management

#### Get All Users

- **GET** `/api/users`
- **Headers**: `Authorization: Bearer <token>`
- **Access**: Admin only
- **Response**: List of users (without passwords)

#### Get Single User

- **GET** `/api/users/:id`
- **Headers**: `Authorization: Bearer <token>`
- **Access**: Admin only
- **Response**: User details (without password)

#### Create User

- **POST** `/api/users`
- **Headers**: `Authorization: Bearer <token>`
- **Access**: Admin only
- **Body**:

```json
{
  "username": "new_user",
  "password": "secure_password",
  "role": "sales_rep"
}
```

#### Update User

- **PUT** `/api/users/:id`
- **Headers**: `Authorization: Bearer <token>`
- **Access**: Admin only
- **Body**: Fields to update

#### Delete User

- **DELETE** `/api/users/:id`
- **Headers**: `Authorization: Bearer <token>`
- **Access**: Admin only

## 🔒 Security Features

1. **Password Hashing**: All passwords are hashed using bcrypt before storage
2. **JWT Authentication**: Secure token-based authentication with expiration
3. **Role-Based Access Control**: Different permissions for admin and sales representatives
4. **Input Validation**: Request validation for all endpoints
5. **Error Handling**: Comprehensive error handling with appropriate HTTP status codes

## 📊 Data Structure

The application uses a `db.json` file with three main collections:

### Users

```json
{
  "id": "unique-id",
  "username": "user_name",
  "password": "hashed_password",
  "role": "admin|sales_rep"
}
```

### Leads

```json
{
  "id": "lead-id",
  "firstName": "First",
  "lastName": "Last",
  "company": "Company Name",
  "email": "email@example.com",
  "status": "New|Contacted|Qualified|Lost|Won",
  "source": "Website|Referral|Cold Call|Other",
  "assignedTo": "username"
}
```

### Activities

```json
{
  "id": "activity-id",
  "leadId": "lead-id",
  "activityType": "Call|Email|Meeting|Note",
  "notes": "Activity notes",
  "timestamp": "ISO 8601 timestamp"
}
```

## 🧪 Testing with cURL

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password123"}'
```

### Get Leads (with token)

```bash
curl -X GET http://localhost:5000/api/leads \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Create Lead (admin only)

```bash
curl -X POST http://localhost:5000/api/leads \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Test","lastName":"User","email":"test@example.com"}'
```

## 🚦 Role Permissions

### Admin Role

- ✅ View all leads
- ✅ Create new leads
- ✅ Update any lead
- ✅ Delete leads
- ✅ Manage all users
- ✅ View and create activities for any lead

### Sales Representative Role

- ✅ View only assigned leads
- ✅ Update only assigned leads
- ❌ Cannot create new leads
- ❌ Cannot delete leads
- ❌ Cannot manage users
- ✅ View and create activities for assigned leads only

## 🛠️ Utility Scripts

### Hash Password Utility

```bash
node utils/hashPassword.js "your_password"
```

This will output the hashed version of the password for manual database updates.

## 📝 Notes

- The default password for all users is `password123` (hashed in the database)
- JWT tokens expire after 24 hours
- The database file (`db.json`) is automatically created if it doesn't exist
- All timestamps are stored in ISO 8601 format
- Deleting a user will unassign their leads
- Deleting a lead will also delete all associated activities

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support, please open an issue in the repository or contact the development team.
