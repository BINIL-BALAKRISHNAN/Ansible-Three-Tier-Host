// ══════════════════════════════════════════════════════════
//  StudentHub — MCQ Question Bank  (20 questions / category)
//  Supports Admin adding/deleting custom questions per course
// ══════════════════════════════════════════════════════════

const AWS = [
  { q:"Which AWS service provides scalable virtual servers (compute instances) in the cloud?", opts:["Amazon S3","Amazon EC2","Amazon RDS","Amazon DynamoDB"], a:1 },
  { q:"Amazon S3 is primarily used for?", opts:["Running applications","Object/file storage","DNS routing","Database hosting"], a:1 },
  { q:"IAM in AWS stands for?", opts:["Internet Access Manager","Identity and Access Management","Integrated Application Module","Instance Allocation Mode"], a:1 },
  { q:"Which AWS service lets you run code without provisioning servers?", opts:["EC2","ECS","Lambda","Lightsail"], a:2 },
  { q:"VPC stands for?", opts:["Virtual Private Cloud","Virtual Public Connection","Verified Private Cluster","Variable Processing Core"], a:0 },
  { q:"Amazon RDS is a managed service for?", opts:["Object storage","Relational databases","DNS management","Content delivery"], a:1 },
  { q:"CloudFront is AWS's service for?", opts:["Compute instances","Content Delivery Network (CDN)","NoSQL database","Email service"], a:1 },
  { q:"AWS Route 53 is used for?", opts:["Container orchestration","DNS management","Serverless functions","Object storage"], a:1 },
  { q:"Which AWS service is a fully managed message queue?", opts:["SNS","SQS","SES","SDK"], a:1 },
  { q:"Amazon CloudWatch is used for?", opts:["Sending push notifications","Monitoring and observability","Auto-scaling instances","Distributing traffic"], a:1 },
  { q:"Elastic Load Balancing distributes incoming traffic across?", opts:["S3 buckets","Multiple EC2 instances","Lambda functions","VPCs"], a:1 },
  { q:"Which AWS service is used for container orchestration using Kubernetes?", opts:["ECS","ECR","EKS","EMR"], a:2 },
  { q:"An AMI (Amazon Machine Image) is?", opts:["A billing report","A template used to launch EC2 instances","A storage class for S3","A type of VPC"], a:1 },
  { q:"Which S3 storage class is most cost-effective for rarely accessed archival data?", opts:["S3 Standard","S3 Intelligent-Tiering","S3 Glacier Deep Archive","S3 One Zone-IA"], a:2 },
  { q:"AWS CloudFormation allows you to?", opts:["Monitor application logs","Provision infrastructure as code","Deploy containers","Manage users"], a:1 },
  { q:"Auto Scaling in AWS automatically adjusts?", opts:["S3 bucket size","Database storage","Number of EC2 instances","IAM permissions"], a:2 },
  { q:"Which AWS service sends email and push notifications?", opts:["SQS","CloudWatch","SNS","SES"], a:2 },
  { q:"AWS Elastic Beanstalk is a?", opts:["NoSQL database","PaaS for deploying web applications","VPN service","DNS service"], a:1 },
  { q:"EC2 security groups act as?", opts:["Load balancers","Virtual firewalls for instances","DNS resolvers","Storage volumes"], a:1 },
  { q:"Which AWS region is used by default when no region is specified in CLI?", opts:["us-east-1","eu-west-1","No default — region must always be specified","us-west-2"], a:2 },
];

const Docker = [
  { q:"Docker is a platform for?", opts:["Virtual machine management","Containerization of applications","Cloud storage","DNS routing"], a:1 },
  { q:"A Docker image is?", opts:["A running application process","A read-only template used to create containers","A live container","A Docker registry"], a:1 },
  { q:"Which command builds a Docker image from a Dockerfile?", opts:["docker run","docker start","docker build","docker create"], a:2 },
  { q:"The Dockerfile instruction that specifies the base image is?", opts:["RUN","CMD","FROM","BASE"], a:2 },
  { q:"Which command runs a Docker container?", opts:["docker start","docker run","docker exec","docker create"], a:1 },
  { q:"Docker Hub is?", opts:["A local Docker registry","A public cloud registry for sharing Docker images","A Docker networking tool","A Docker monitoring tool"], a:1 },
  { q:"Docker Compose is used to?", opts:["Build single images","Run and manage multi-container applications","Monitor container health","Push images to a registry"], a:1 },
  { q:"A Docker volume is used for?", opts:["Networking between containers","Persistent storage that survives container restarts","Building images faster","Reducing image size"], a:1 },
  { q:"Which command lists all currently running Docker containers?", opts:["docker list","docker images","docker ps","docker show"], a:2 },
  { q:"The Dockerfile EXPOSE instruction?", opts:["Opens a port on the host","Documents the port the container listens on","Binds the container to the host network","Publishes a port"], a:1 },
  { q:"CMD in a Dockerfile defines?", opts:["Commands run during image build","The base image","The default command run when container starts","Environment variables"], a:2 },
  { q:"RUN in a Dockerfile executes commands?", opts:["At container startup","During image build time","When a container is stopped","During docker push"], a:1 },
  { q:"Which command removes a stopped Docker container?", opts:["docker stop","docker delete","docker rm","docker kill"], a:2 },
  { q:"What is a multi-stage Docker build?", opts:["Running multiple containers simultaneously","Using multiple FROM instructions to reduce final image size","Building images on multiple machines","Pushing to multiple registries"], a:1 },
  { q:"The docker-compose.yml file is used to?", opts:["Define Dockerfile instructions","Define and configure multi-service applications","Configure Docker Hub credentials","Set Docker daemon settings"], a:1 },
  { q:"Which command pulls a Docker image from a registry?", opts:["docker fetch","docker download","docker pull","docker get"], a:2 },
  { q:"The `-v` flag in `docker run` is used for?", opts:["Setting environment variables","Enabling verbose mode","Mounting volumes (host directory into container)","Specifying the image version"], a:2 },
  { q:"Which command pushes a Docker image to Docker Hub?", opts:["docker upload","docker push","docker publish","docker send"], a:1 },
  { q:"Docker containers are isolated using Linux?", opts:["Virtual machines","Namespaces and cgroups","Hypervisors","Kernel modules"], a:1 },
  { q:"Which command shows the logs of a running container?", opts:["docker info","docker inspect","docker logs","docker events"], a:2 },
];

const DevOps = [
  { q:"CI/CD stands for?", opts:["Code Integration / Code Deployment","Continuous Integration / Continuous Delivery-Deployment","Central Integration / Central Deployment","Compiled Integration / Compiled Deployment"], a:1 },
  { q:"Jenkins is primarily used as?", opts:["A container runtime","An open-source CI/CD automation server","A cloud provider","A version control system"], a:1 },
  { q:"Git is a?", opts:["Bug tracking tool","Distributed version control system","CI/CD pipeline tool","Cloud deployment platform"], a:1 },
  { q:"Infrastructure as Code (IaC) means?", opts:["Writing application code","Managing and provisioning infrastructure via code/config files","Coding directly on servers","Automated testing of infrastructure"], a:1 },
  { q:"Terraform is used for?", opts:["Container orchestration","Configuration management","Infrastructure provisioning (IaC)","Log aggregation"], a:2 },
  { q:"What is a DevOps pipeline?", opts:["A type of network cable","An automated workflow: code → build → test → deploy","A database schema","A monitoring dashboard"], a:1 },
  { q:"Kubernetes is used for?", opts:["Automated testing","Version control","Container orchestration at scale","Log management"], a:2 },
  { q:"In Scrum, a sprint is?", opts:["A code review meeting","A fixed-length iteration (usually 1-4 weeks) of development work","A type of CI pipeline","A deployment strategy"], a:1 },
  { q:"Blue-Green deployment involves?", opts:["Using two colours in the UI","Switching traffic between two identical environments for zero-downtime releases","Blue team vs. green team code reviews","Two different CI tools"], a:1 },
  { q:"SRE stands for?", opts:["Software Release Engineering","Secure Runtime Environment","Site Reliability Engineering","System Resource Evaluation"], a:2 },
  { q:"Ansible is a tool for?", opts:["Container orchestration","CI/CD pipelines","Configuration management and automation","Log monitoring"], a:2 },
  { q:"What is a 'canary deployment'?", opts:["Deploying only to test environments","Releasing to a small subset of users first before full rollout","Deploying with blue-green strategy","Rolling back a failed deployment"], a:1 },
  { q:"The ELK Stack (Elasticsearch, Logstash, Kibana) is used for?", opts:["Container management","CI/CD pipelines","Log aggregation and visualisation","Infrastructure provisioning"], a:2 },
  { q:"'Shift left' in DevOps means?", opts:["Moving deployment to the left side of the pipeline","Moving security and testing earlier in the development process","Prioritising frontend over backend","Reducing server costs"], a:1 },
  { q:"A webhook is?", opts:["A type of API key","An automated HTTP callback triggered by an event","A Docker networking mode","A Git branching strategy"], a:1 },
  { q:"GitFlow branching strategy uses?", opts:["Only one main branch","Feature branches merged into develop, then into main/master","Direct commits to production","One branch per sprint"], a:1 },
  { q:"YAML stands for?", opts:["Yet Another Markup Language","YAML Ain't Markup Language","Your App Markup Language","Young Application Module Language"], a:1 },
  { q:"Which of these is a container orchestration tool?", opts:["Ansible","Terraform","Kubernetes","Jenkins"], a:2 },
  { q:"What does 'immutable infrastructure' mean?", opts:["Infrastructure that cannot be monitored","Servers are never modified after deployment; replaced instead","Infrastructure without automation","Read-only code repositories"], a:1 },
  { q:"Monitoring in DevOps is used to?", opts:["Write application code","Track system health, performance, and alerts","Manage source control","Automate testing"], a:1 },
];

const Python = [
  { q:"Python was created by?", opts:["James Gosling","Linus Torvalds","Guido van Rossum","Dennis Ritchie"], a:2 },
  { q:"PEP 8 is?", opts:["A Python error code","The official Python style guide","A Python package manager","A Python testing library"], a:1 },
  { q:"Python lists are?", opts:["Ordered and immutable","Unordered and mutable","Ordered and mutable","Unordered and immutable"], a:2 },
  { q:"A lambda function in Python is?", opts:["A cloud function","An anonymous, single-expression function","A class method","A recursive function"], a:1 },
  { q:"What does the `len()` function return?", opts:["The last element of a sequence","The sum of a list","The number of items in a sequence","The type of an object"], a:2 },
  { q:"How do you define a class in Python?", opts:["def ClassName:","function ClassName:","class ClassName:","object ClassName:"], a:2 },
  { q:"In Python, `self` refers to?", opts:["The parent class","The current module","The current instance of the class","A global variable"], a:2 },
  { q:"A Python dictionary stores data as?", opts:["Ordered lists","Key-value pairs","Sets of unique values","Tuples"], a:1 },
  { q:"What does `import` do in Python?", opts:["Defines a new function","Creates a new class","Loads an external module or library","Loops through a list"], a:2 },
  { q:"The `__init__` method in a Python class is?", opts:["A destructor method","A static method","The constructor that initialises object attributes","A class method decorator"], a:2 },
  { q:"List comprehension in Python is used to?", opts:["Delete items from a list","Create lists in a compact, readable way using expressions","Sort a list","Convert a list to a tuple"], a:1 },
  { q:"pip is used to?", opts:["Run Python scripts","Install and manage Python packages","Compile Python code","Debug Python programs"], a:1 },
  { q:"A Python tuple differs from a list because tuples are?", opts:["Unordered","Slower","Immutable (cannot be changed after creation)","Always empty"], a:2 },
  { q:"The `try-except` block in Python is used for?", opts:["Defining classes","Looping through data","Handling exceptions and errors","Importing modules"], a:2 },
  { q:"A Python decorator is?", opts:["A comment style","A function that modifies or wraps another function","A type of loop","A list method"], a:1 },
  { q:"What does `range(5)` generate?", opts:["[1, 2, 3, 4, 5]","[0, 1, 2, 3, 4]","[0, 1, 2, 3, 4, 5]","[5, 4, 3, 2, 1]"], a:1 },
  { q:"Flask is?", opts:["A Python testing framework","A data science library","A lightweight Python web framework","A Python package manager"], a:2 },
  { q:"NumPy is primarily used for?", opts:["Web development","Machine learning model training","Numerical computing and array operations","Database management"], a:2 },
  { q:"A Python generator is?", opts:["A function that returns a list","A function that yields values one at a time (lazily)","A class that creates objects","A decorator for async functions"], a:1 },
  { q:"What is inheritance in Python OOP?", opts:["A child class acquiring properties and methods from a parent class","Hiding internal details of a class","Defining multiple methods with the same name","Converting objects to strings"], a:0 },
];

const Kubernetes = [
  { q:"Kubernetes is used for?", opts:["Running virtual machines","Container orchestration at scale","Log management","Network routing"], a:1 },
  { q:"kubectl is?", opts:["A Kubernetes monitoring tool","The command-line tool used to interact with Kubernetes clusters","A container runtime","A Kubernetes plugin"], a:1 },
  { q:"A Pod in Kubernetes is?", opts:["A type of cluster node","The smallest deployable unit, containing one or more containers","A storage volume","A service endpoint"], a:1 },
  { q:"A Deployment in Kubernetes manages?", opts:["Persistent storage","Network policies","ReplicaSets and rolling updates of Pods","User authentication"], a:2 },
  { q:"A Kubernetes Service provides?", opts:["Persistent storage for pods","A network abstraction that exposes a set of Pods","An auto-scaling mechanism","A monitoring dashboard"], a:1 },
  { q:"Namespaces in Kubernetes are used to?", opts:["Store container images","Create virtual clusters within a physical cluster","Define network policies","Manage node resources"], a:1 },
  { q:"A ConfigMap is used to?", opts:["Store sensitive passwords","Store non-sensitive configuration data for Pods","Define network rules","Manage storage volumes"], a:1 },
  { q:"A Kubernetes Secret is used to?", opts:["Store logs","Store sensitive data such as passwords and API keys","Configure network policies","Define resource limits"], a:1 },
  { q:"A ReplicaSet ensures?", opts:["That a pod runs on every node","A specified number of pod replicas are running at all times","Load balancing across nodes","Rolling deployments"], a:1 },
  { q:"A DaemonSet ensures?", opts:["A specified replica count","A copy of a pod runs on every node in the cluster","Persistent storage for pods","Auto-scaling based on CPU"], a:1 },
  { q:"etcd in Kubernetes is?", opts:["A container runtime","A logging tool","A distributed key-value store holding all cluster state data","A network proxy"], a:2 },
  { q:"Which command lists all pods in the current namespace?", opts:["kubectl show pods","kubectl get pods","kubectl list pods","kubectl describe all"], a:1 },
  { q:"A PersistentVolume (PV) in Kubernetes is?", opts:["A type of pod","A cluster-level storage resource provisioned by an admin","A network interface","A type of service"], a:1 },
  { q:"A LoadBalancer service type in Kubernetes?", opts:["Only works within the cluster","Exposes the service externally using a cloud provider's load balancer","Routes traffic between namespaces","Provides persistent storage"], a:1 },
  { q:"Helm is best described as?", opts:["A container runtime","A monitoring tool","A package manager for Kubernetes applications","A logging aggregator"], a:2 },
  { q:"A liveness probe in Kubernetes?", opts:["Checks if a container is ready to serve traffic","Checks if a container is alive and restarts it if not","Monitors node health","Scales pods up and down"], a:1 },
  { q:"Horizontal Pod Autoscaling (HPA) automatically scales?", opts:["Node count","Storage capacity","Pod count based on CPU/memory metrics","Namespace limits"], a:2 },
  { q:"A node in a Kubernetes cluster is?", opts:["A type of pod","A worker machine (physical or virtual) that runs pods","A network namespace","A storage pool"], a:1 },
  { q:"Which command applies a YAML configuration file to a cluster?", opts:["kubectl create -f","kubectl run -f","kubectl apply -f","kubectl deploy -f"], a:2 },
  { q:"An Ingress resource in Kubernetes is used to?", opts:["Store secrets","Manage external HTTP/HTTPS access to services","Auto-scale deployments","Run DaemonSets"], a:1 },
];

const General = [
  { q:"What does HTTP stand for?", opts:["HyperText Transfer Protocol","High Transfer Text Protocol","HyperText Transmission Process","Hosted Transfer Text Protocol"], a:0 },
  { q:"REST API stands for?", opts:["Remote Execution State Transfer API","Representational State Transfer API","Responsive Event State Transfer API","Registered Entity State Transfer API"], a:1 },
  { q:"What is a firewall?", opts:["A type of database","A tool that monitors and controls network traffic based on security rules","A programming language","An operating system component for memory management"], a:1 },
  { q:"What is an operating system?", opts:["An application for browsing the web","Software that manages hardware resources and provides services for programs","A type of database","A programming environment"], a:1 },
  { q:"What is an IP address?", opts:["A website domain name","A unique numerical label assigned to devices on a network","A type of encryption key","A database connection string"], a:1 },
  { q:"What is a load balancer?", opts:["A database scaling tool","A tool that distributes network traffic across multiple servers","A code compilation tool","A monitoring dashboard"], a:1 },
  { q:"SSL/TLS is used for?", opts:["Speeding up websites","Encrypting data in transit between client and server","Database replication","Container networking"], a:1 },
  { q:"What is a CDN?", opts:["Central Data Network","Content Delivery Network that delivers content from servers closer to users","A type of CI/CD tool","A cloud database service"], a:1 },
  { q:"What does SSH stand for?", opts:["Secure Shell","System Shell Handler","Super Shell Host","Secure Socket Handler"], a:0 },
  { q:"What is a microservices architecture?", opts:["Running all app components in one large server","Structuring an app as a collection of small, independently deployable services","A type of monolithic database design","A mobile development pattern"], a:1 },
  { q:"What is a relational database?", opts:["A database that stores files","A database that stores data in tables with relationships between them","A NoSQL document store","A key-value database"], a:1 },
  { q:"What does JSON stand for?", opts:["JavaScript Standard Object Notation","JavaScript Serialized Output Notation","JavaScript Object Notation","Java Serialized Object Network"], a:2 },
  { q:"What is caching?", opts:["Deleting old data","Storing frequently accessed data temporarily for faster retrieval","Encrypting database records","Compressing log files"], a:1 },
  { q:"What is a git repository?", opts:["A code hosting service","A directory where Git tracks all changes to your project files","A type of database","A cloud server"], a:1 },
  { q:"What is containerisation?", opts:["Packaging apps in virtual machines","Packaging app code with its dependencies into isolated containers","Storing data in containers","A network protocol"], a:1 },
  { q:"What is an API?", opts:["A programming language","A type of database","A set of rules allowing different software systems to communicate","A monitoring tool"], a:2 },
  { q:"What is agile software development?", opts:["Writing code without documentation","An iterative approach to software delivery with frequent feedback","A type of waterfall methodology","A code review process"], a:1 },
  { q:"What does DNS stand for?", opts:["Dynamic Networking System","Domain Name System","Distributed Network Service","Digital Name Service"], a:1 },
  { q:"What is version control?", opts:["Controlling software versions on app stores","A system to track and manage changes to code over time","A build versioning tool","A deployment versioning strategy"], a:1 },
  { q:"What is a database index?", opts:["A table of database users","A data structure that improves the speed of data retrieval operations","A list of all databases","A type of foreign key"], a:1 },
];

export const questionBank = { AWS, Docker, DevOps, Python, Kubernetes, General };

// ── Admin Custom Questions Management (per course or category) ───────────────
export function getCustomQuestions(courseId) {
  try {
    const raw = localStorage.getItem(`admin_quiz_questions_${courseId}`);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export function saveCustomQuestion(courseId, questionObj) {
  try {
    const existing = getCustomQuestions(courseId);
    existing.push(questionObj);
    localStorage.setItem(`admin_quiz_questions_${courseId}`, JSON.stringify(existing));
    return true;
  } catch (e) {
    console.error("Failed to save custom question:", e);
    return false;
  }
}

export function deleteCustomQuestion(courseId, index) {
  try {
    const existing = getCustomQuestions(courseId);
    existing.splice(index, 1);
    localStorage.setItem(`admin_quiz_questions_${courseId}`, JSON.stringify(existing));
    return true;
  } catch (e) {
    return false;
  }
}

// ── Public API to Get Exactly 20 Questions for Exam ──────────────────────────
export function getQuestions(category, courseId) {
  const custom = courseId ? getCustomQuestions(courseId) : [];
  const bank = questionBank[category] || questionBank["General"] || General;
  const backupBank = General;

  // Custom questions come first
  let combined = [...custom];

  // Fill remainder from category bank (shuffled)
  const shuffledBank = [...bank].sort(() => Math.random() - 0.5);
  for (const q of shuffledBank) {
    if (combined.length >= 20) break;
    if (!combined.some(item => item.q === q.q)) {
      combined.push(q);
    }
  }

  // If still less than 20, fill with backup general questions
  if (combined.length < 20) {
    const shuffledBackup = [...backupBank].sort(() => Math.random() - 0.5);
    for (const q of shuffledBackup) {
      if (combined.length >= 20) break;
      if (!combined.some(item => item.q === q.q)) {
        combined.push(q);
      }
    }
  }

  // Ensure exactly 20 items returned
  return combined.slice(0, 20);
}
