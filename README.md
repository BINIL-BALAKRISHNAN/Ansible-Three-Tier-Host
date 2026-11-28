# AWS Three-Tier Architecture Deployment Using Ansible

## Project Overview

This project demonstrates the deployment of a three-tier web application architecture on AWS using Ansible automation.

The application is deployed across separate EC2 instances, with a centralized Amazon RDS database for persistent data storage.

Ansible is used to automate server configuration, application deployment, dependency installation, service management, and frontend/backend configuration.

## Architecture

The project follows a three-tier architecture:

1. **Presentation Tier (Frontend)** – Hosts the React application using Nginx.
2. **Application Tier (Backend)** – Runs the Flask REST API using Gunicorn.
3. **Database Tier** – Uses Amazon RDS MySQL to store application data.

### Architecture Components

| Component | Technology |
|---|---|
| Cloud Provider | AWS |
| Infrastructure | Amazon EC2 |
| Configuration Management | Ansible |
| Frontend | React.js |
| Frontend Web Server | Nginx |
| Backend | Python Flask |
| Application Server | Gunicorn |
| Database | Amazon RDS MySQL |
| Database Connector | PyMySQL |
| Operating System | Amazon Linux |
| Version Control | Git and GitHub |

## Architecture Diagram

```text
                   Internet
                      |
                      |
                Application URL
                      |
                      v
              Frontend EC2 Instance
                   (Nginx)
                      |
                      |
                React Application
                      |
                  API Requests
                      |
                      v
              Backend EC2 Instance
                 (Gunicorn)
                      |
                      v
                 Flask API
                      |
                      |
                      v
                Amazon RDS
                  (MySQL)
                      |
                      v
                Database
             student_management
```

## Project Structure

```text
ansible-three-tier-lab/
│
├── ansible.cfg
├── inventory.yml
├── site.yml
│
├── app/
│   └── backend/
│       └── Flask application source code
│
├── backend/
│   ├── tasks/
│   │   └── main.yml
│   ├── handlers/
│   │   └── main.yml
│   ├── templates/
│   ├── files/
│   ├── defaults/
│   │   └── main.yml
│   └── README.md
│
├── frontend/
│   ├── tasks/
│   │   └── main.yml
│   ├── handlers/
│   │   └── main.yml
│   ├── templates/
│   ├── files/
│   └── defaults/
│       └── main.yml
│
└── README.md
```

*Note: Adjust the structure above if your actual repository contains additional roles or files.*

## AWS Infrastructure Setup

The project uses the following AWS resources:

### 1. EC2 Instances

Separate EC2 instances are provisioned for the frontend, backend, and Ansible control node.

| Instance | Purpose |
|---|---|
| Ansible Control Node | Executes Ansible playbooks |
| Frontend EC2 | Hosts the React application |
| Backend EC2 | Runs the Flask application |

### 2. Amazon RDS

Amazon RDS MySQL is used as the centralized database server.

Database configuration:

- Database Engine: MySQL
- Database Name: student_management
- Database Port: 3306
- Database Host: Amazon RDS endpoint

The backend EC2 instance connects to RDS using database credentials configured on the backend server.

**Security Group Configuration**

- Frontend: Allow HTTP traffic on port 80.
- Backend: Allow application traffic from the frontend.
- RDS: Allow MySQL traffic on port 3306 from the backend security group.
- SSH: Allow port 22 only from trusted IP addresses.

Never expose the RDS database port publicly.

## Ansible Configuration

Ansible is used to automate the deployment process.

### Inventory Configuration

The `inventory.yml` file defines the target EC2 instances.

Example:

```yaml
all:
  children:
    frontend:
      hosts:
        frontend1:
          ansible_host: FRONTEND_PUBLIC_IP

    backend:
      hosts:
        backend1:
          ansible_host: BACKEND_PUBLIC_IP

  vars:
    ansible_user: ec2-user
    ansible_ssh_private_key_file: /path/to/key.pem
```

Replace the example IP addresses and private key path with your actual values.

### Ansible Configuration File

The `ansible.cfg` file defines the default Ansible settings.

Example:

```ini
[defaults]
inventory = inventory.yml
host_key_checking = False
remote_user = ec2-user
roles_path = .
```

## Deployment Process

### Step 1: Prepare the Ansible Control Node

Install Ansible on the control node.

```bash
sudo dnf update -y
sudo dnf install ansible-core -y
```

Verify the installation:

```bash
ansible --version
```

### Step 2: Verify EC2 Connectivity

Test connectivity to all managed nodes:

```bash
ansible all -m ping
```

Expected result:

```text
frontend1 | SUCCESS => {
    "ping": "pong"
}

backend1 | SUCCESS => {
    "ping": "pong"
}
```

### Step 3: Deploy the Backend

The backend Ansible role automates:

- Creating the backend deployment directory.
- Installing Python and required system dependencies.
- Uploading Flask application source code.
- Creating a Python virtual environment.
- Installing Python dependencies.
- Configuring database connection settings.
- Configuring Gunicorn.
- Creating and managing the systemd service.
- Starting and enabling the backend application.

Run the backend deployment playbook:

```bash
ansible-playbook site.yml --limit backend
```

### Step 4: Configure Amazon RDS Connectivity

Configure the backend application with the RDS connection details.

Example environment variables:

```env
DB_TYPE=mysql
DB_HOST=YOUR_RDS_ENDPOINT
DB_PORT=3306
DB_NAME=student_management
DB_USER=YOUR_DB_USERNAME
DB_PASSWORD=YOUR_DB_PASSWORD
```

Keep database credentials secure. Do not commit `.env` files or passwords to GitHub.

Verify database connectivity from the backend instance.

### Step 5: Deploy the Frontend

The frontend Ansible role automates:

- Installing Nginx.
- Creating the frontend deployment directory.
- Uploading the React production build.
- Configuring Nginx.
- Configuring frontend-to-backend API communication.
- Starting and enabling the Nginx service.

The React production build is generated using:

```bash
npm install
npm run build
```

The generated `dist` directory is deployed to the frontend EC2 instance.

Run the frontend deployment:

```bash
ansible-playbook site.yml --limit frontend
```

### Step 6: Verify Application Services

Check Nginx:

```bash
sudo systemctl status nginx
```

Check the backend service:

```bash
sudo systemctl status studenthub
```

Check the backend API:

```bash
curl http://localhost:5000
```

Check the frontend:

```bash
curl http://localhost
```

## Running the Complete Deployment

To deploy both frontend and backend using Ansible:

```bash
ansible-playbook site.yml
```

To deploy only the backend:

```bash
ansible-playbook site.yml --limit backend
```

To deploy only the frontend:

```bash
ansible-playbook site.yml --limit frontend
```

## Application Testing

After successful deployment:

1. Open the frontend EC2 public IP address in a browser.
2. Verify that the React application loads.
3. Test student registration and login.
4. Test the admin login.
5. Verify that frontend API requests reach the Flask backend.
6. Verify that backend requests successfully connect to Amazon RDS.
7. Confirm that application data is stored in the RDS database.

## Security Best Practices

- Use SSH key-based authentication.
- Restrict SSH access to trusted IP addresses.
- Never expose database credentials in GitHub.
- Use security group references for EC2-to-RDS communication.
- Keep the RDS database private.
- Use HTTPS with an SSL/TLS certificate for production.
- Store sensitive credentials using Ansible Vault or AWS Secrets Manager.
- Apply least-privilege IAM policies.
- Avoid using unrestricted inbound security group rules.

## Troubleshooting

### Ansible SSH Connection Failure

Check SSH connectivity:

```bash
ssh -i key.pem ec2-user@EC2_PUBLIC_IP
```

Verify the inventory file and private key permissions.

### Nginx Not Starting

Check Nginx configuration:

```bash
sudo nginx -t
```

Check service logs:

```bash
sudo journalctl -u nginx -xe
```

### Backend Service Failure

Check the service:

```bash
sudo systemctl status studenthub
```

View application logs:

```bash
sudo journalctl -u studenthub -f
```

### RDS Connection Failure

Verify:

- RDS endpoint.
- Database username and password.
- Database name.
- RDS security group inbound rules.
- Backend security group.
- MySQL port 3306 connectivity.

## Technologies Learned

Through this project, the following concepts are demonstrated:

- AWS EC2 instance management.
- Amazon RDS MySQL configuration.
- Three-tier application architecture.
- Ansible inventory management.
- Ansible playbooks and roles.
- Automated application deployment.
- Linux service management using systemd.
- Nginx web server configuration.
- Flask backend deployment.
- Gunicorn application serving.
- React production build deployment.
- AWS security groups.
- EC2-to-RDS connectivity.
- Git and GitHub version control.

## Conclusion

This project demonstrates how Ansible can automate the deployment of a full-stack web application on AWS using a three-tier architecture.

By separating the frontend, backend, and database layers, the application becomes easier to manage, maintain, troubleshoot, and scale.

The project also provides practical experience with AWS infrastructure, configuration management, application deployment, and cloud database integration.

---

**Author:** Binil

**Project:** AWS Three-Tier Architecture Deployment Using Ansible
