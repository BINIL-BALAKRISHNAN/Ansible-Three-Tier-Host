# AWS Three-Tier Application Deployment Using Ansible

A beginner-friendly DevOps project demonstrating how to deploy a full-stack web application on AWS using **Ansible automation**.

## About the Project

This project demonstrates the deployment of a three-tier web application on AWS using separate EC2 instances for the frontend and backend, with Amazon RDS MySQL as the database.

Ansible is used to automate server configuration and application deployment, reducing the need to manually configure each EC2 instance.

The project uses Ansible roles to organize deployment tasks into reusable and manageable components.

### What I Built

- A React frontend hosted using Nginx.
- A Flask REST API running with Gunicorn.
- An Amazon RDS MySQL database.
- Separate EC2 instances for frontend and backend.
- An Ansible control node to automate deployment.
- Ansible roles for frontend and backend configuration.

---

## Architecture

The application follows a three-tier architecture.

| Tier | Technology | Responsibility |
|---|---|---|
| Presentation | React + Nginx | Displays the user interface |
| Application | Flask + Gunicorn | Handles API requests and business logic |
| Database | Amazon RDS MySQL | Stores application data |

### Architecture Diagram

```text
                       Internet
                          |
                          v
                    User Browser
                          |
                          v
                Frontend EC2 Instance
                     Nginx
                       |
                  React App
                       |
                  API Requests
                       |
                       v
                Backend EC2 Instance
                    Gunicorn
                       |
                    Flask API
                       |
                       v
                 Amazon RDS
                    MySQL
                       |
                       v
               student_management
```

### Ansible Deployment Flow

```text
             Ansible Control Node
                      |
                      v
                site.yml
                      |
            +---------+---------+
            |                   |
            v                   v
       Backend Role        Frontend Role
            |                   |
            v                   v
       Backend EC2         Frontend EC2
            |                   |
       Flask + Gunicorn     React + Nginx
            |
            v
       Amazon RDS MySQL
```

---

## AWS Infrastructure

The project uses the following AWS resources:

| Resource | Purpose |
|---|---|
| Amazon EC2 | Hosts the application and Ansible control node |
| Amazon RDS MySQL | Stores application data |
| Amazon VPC | Provides network isolation |
| Subnets | Separate resources based on network requirements |
| Security Groups | Control traffic between application tiers |
| IAM | Manages AWS permissions |

### EC2 Instances

| Instance | Purpose |
|---|---|
| Ansible Control Node | Runs Ansible playbooks |
| Frontend EC2 | Hosts React application using Nginx |
| Backend EC2 | Runs Flask application using Gunicorn |

### Database Configuration

- Database engine: MySQL
- Database name: `student_management`
- Database port: `3306`
- Database host: Amazon RDS endpoint

The backend EC2 instance connects to RDS using the configured database credentials.

---

## Project Structure

```text
ansible-three-tier-lab/
│
├── ansible.cfg
├── inventory.yml
├── site.yml
│
├── app/
│   ├── backend/
│   │   ├── app.py
│   │   ├── requirements.txt
│   │   ├── models/
│   │   ├── routes/
│   │   └── other Flask files
│   │
│   └── frontend/
│       ├── package.json
│       ├── package-lock.json
│       ├── index.html
│       ├── src/
│       ├── public/
│       └── other React files
│
├── roles/
│   │
│   ├── backend/
│   │   ├── tasks/
│   │   │   └── main.yml
│   │   ├── handlers/
│   │   │   └── main.yml
│   │   ├── templates/
│   │   ├── files/
│   │   ├── defaults/
│   │   │   └── main.yml
│   │   └── README.md
│   │
│   └── frontend/
│       ├── tasks/
│       │   └── main.yml
│       ├── handlers/
│       │   └── main.yml
│       ├── templates/
│       ├── files/
│       ├── defaults/
│       │   └── main.yml
│       └── README.md
│
└── README.md
```

### Understanding the Structure

**`app/`**

Contains the actual application source code.

- `app/backend/` – Flask application.
- `app/frontend/` – React application.

**`roles/`**

Contains Ansible deployment instructions.

- `tasks/` – Tasks executed by Ansible.
- `handlers/` – Actions triggered when configuration changes.
- `templates/` – Jinja2 configuration templates.
- `files/` – Static files copied to managed servers.
- `defaults/` – Default variables for the role.

**`site.yml`**

The main playbook that executes the frontend and backend roles.

---

## How Ansible Works in This Project

Ansible is a configuration management and automation tool.

Instead of manually installing packages and configuring services on every EC2 instance, we define the configuration in YAML files.

Ansible connects to the managed EC2 instances using SSH and executes the required tasks.

### Deployment Workflow

1. Ansible reads the inventory file.
2. It identifies the frontend and backend EC2 instances.
3. It connects to the instances using SSH.
4. It executes the tasks defined in the selected role.
5. It installs dependencies and deploys application files.
6. It configures and starts the required services.

---

## Prerequisites

Before starting the deployment, make sure you have:

- An AWS account.
- Basic knowledge of EC2 and security groups.
- Ansible installed on the control node.
- SSH access to the EC2 instances.
- Your Flask backend source code.
- Your React frontend source code.
- An Amazon RDS MySQL database.
- Node.js and npm available on the machine used to build React.

---

## Step 1: Install Ansible

Connect to your Ansible control node.

Install Ansible on Amazon Linux:

```bash
sudo dnf update -y
sudo dnf install ansible-core -y
```

Verify the installation:

```bash
ansible --version
```

---

## Step 2: Configure Ansible

### ansible.cfg

Create the `ansible.cfg` file in the project root.

```ini
[defaults]
inventory = inventory.yml
roles_path = roles
remote_user = ec2-user
```

This configuration tells Ansible where to find the inventory, roles, and default SSH user.

### inventory.yml

The inventory file contains the EC2 instances managed by Ansible.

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
    ansible_ssh_private_key_file: /home/ec2-user/mykey.pem
```

Replace the example IP addresses and private key path with your actual values.

---

## Step 3: Configure the Main Playbook

Create `site.yml`.

```yaml
---
- name: Deploy Backend Application
  hosts: backend
  become: yes

  roles:
    - backend


- name: Deploy Frontend Application
  hosts: frontend
  become: yes

  roles:
    - frontend
```

The first play deploys the backend.

The second play deploys the frontend.

This keeps the deployment organized and allows each tier to be managed independently.

---

## Step 4: Deploy the Backend

The backend role automates the following tasks:

- Install Python and required packages.
- Create the application directory.
- Copy Flask source code.
- Create a Python virtual environment.
- Install Python dependencies.
- Configure database connection settings.
- Configure Gunicorn.
- Create a systemd service.
- Start and enable the backend service.

### Backend Application Directory

The Flask application is deployed to:

```text
/opt/studenthub/
```

Example:

```text
/opt/studenthub/
├── app.py
├── requirements.txt
├── models/
├── routes/
└── venv/
```

### Backend Service

Gunicorn is used to run the Flask application.

Example:

```bash
gunicorn --workers 2 --bind 0.0.0.0:5000 app:app
```

The exact command depends on the entry point of your Flask application.

The backend service is managed using systemd.

Example service name:

```text
studenthub.service
```

### Deploy Backend

From the project root:

```bash
ansible-playbook site.yml --limit backend
```

---

## Step 5: Configure Amazon RDS

Amazon RDS MySQL is used as the centralized database.

The Flask application connects to RDS using the database endpoint.

Example configuration:

```text
DB_HOST=YOUR_RDS_ENDPOINT
DB_PORT=3306
DB_NAME=student_management
DB_USER=YOUR_DB_USERNAME
DB_PASSWORD=YOUR_DB_PASSWORD
```

Configure these values securely in the backend application.

### RDS Security Group

Allow inbound MySQL traffic:

```text
Type: MySQL
Port: 3306
Source: Backend EC2 Security Group
```

Do not allow MySQL traffic from the entire internet.

---

## Step 6: Build the React Frontend

Move into the frontend application directory:

```bash
cd app/frontend
```

Install dependencies:

```bash
npm install
```

Generate the production build:

```bash
npm run build
```

For a Vite application, the production files are generated inside:

```text
app/frontend/dist/
```

The `dist/` directory contains the static files that Nginx will serve.

---

## Step 7: Deploy the Frontend

The frontend role automates:

- Install Nginx.
- Create the frontend deployment directory.
- Copy the React production build.
- Configure Nginx.
- Start and enable Nginx.

The React production files are deployed to:

```text
/usr/share/nginx/html/
```

### Deploy Frontend

From the project root:

```bash
ansible-playbook site.yml --limit frontend
```

---

## Step 8: Deploy the Complete Application

To deploy both frontend and backend:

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

---

## Step 9: Verify the Deployment

### Test Ansible Connectivity

```bash
ansible all -m ping
```

Expected output:

```text
frontend1 | SUCCESS => {
    "ping": "pong"
}

backend1 | SUCCESS => {
    "ping": "pong"
}
```

### Check Nginx

On the frontend EC2 instance:

```bash
sudo systemctl status nginx
```

Test the Nginx configuration:

```bash
sudo nginx -t
```

### Check Backend Service

On the backend EC2 instance:

```bash
sudo systemctl status studenthub
```

View backend logs:

```bash
sudo journalctl -u studenthub -f
```

### Test Backend API

```bash
curl http://localhost:5000
```

Use an actual API endpoint if the application does not provide a root endpoint.

### Test Frontend

```bash
curl http://localhost
```

Open the frontend EC2 public IP address in your browser.

---

## Security Best Practices

- Use SSH key-based authentication.
- Restrict SSH access to trusted IP addresses.
- Keep the RDS database private.
- Allow database access only from the backend security group.
- Never expose port 3306 publicly.
- Do not commit database passwords to GitHub.
- Use AWS Secrets Manager or another secure secrets management solution.
- Apply least-privilege IAM permissions.
- Use HTTPS for production applications.
- Keep EC2 instances and application dependencies updated.

---

## Troubleshooting

### Ansible SSH Connection Failure

Test SSH connectivity:

```bash
ssh -i mykey.pem ec2-user@EC2_PUBLIC_IP
```

Check:

- EC2 IP address.
- SSH username.
- Private key path.
- Security group rules.
- Network connectivity.

### Nginx Not Starting

```bash
sudo nginx -t
sudo systemctl status nginx
sudo journalctl -u nginx -xe
```

### Backend Service Failure

```bash
sudo systemctl status studenthub
sudo journalctl -u studenthub -f
```

Check the Gunicorn command, Python dependencies, application entry point, and database configuration.

### RDS Connection Failure

Verify:

- RDS endpoint.
- Database username and password.
- Database name.
- Backend security group.
- RDS security group.
- MySQL port 3306 connectivity.

---

## What I Learned

Through this project, I gained practical experience with:

- AWS EC2 and Amazon RDS.
- Three-tier application architecture.
- Ansible inventory and playbooks.
- Ansible roles and reusable automation.
- Linux package and service management.
- Nginx configuration.
- Flask and Gunicorn deployment.
- React production builds.
- AWS security groups.
- EC2-to-RDS connectivity.
- Git and GitHub.

---

## Conclusion

This project demonstrates how Ansible can simplify the deployment of a full-stack web application on AWS.

By separating the frontend, backend, and database tiers, the application becomes easier to manage, maintain, and troubleshoot.

Using Ansible roles helps organize deployment tasks into reusable components and reduces manual configuration across EC2 instances.

The project provides hands-on experience with AWS infrastructure, Linux administration, configuration management, and DevOps automation.

---

**Author:** Binil  
**Project:** AWS Three-Tier Architecture Deployment Using Ansible
