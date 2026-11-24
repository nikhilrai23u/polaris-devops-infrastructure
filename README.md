# Polaris DevOps Infrastructure Automation

## Project Overview

This project demonstrates the deployment, configuration management, and monitoring of the Polaris web application using four DevOps technologies: Terraform, Ansible, Puppet, and Nagios.

The infrastructure runs locally using Docker Desktop integrated with WSL2 Ubuntu. Docker provides the container runtime, while the four DevOps tools perform separate responsibilities.

## Technology Stack

| Technology | Responsibility |
|---|---|
| Terraform | Infrastructure provisioning and Docker network management |
| Ansible | Automated Polaris container deployment |
| Puppet | Configuration enforcement and runtime file permissions |
| Nagios | Application availability and HTTP monitoring |
| Docker | Container runtime |
| Ubuntu on WSL2 | Local execution environment |

## Architecture

1. Terraform provisions a dedicated Docker network named `polaris-devops-network`.
2. Docker builds the Polaris application image.
3. Ansible deploys the application container and connects it to the Terraform-managed network.
4. Puppet enforces secure permissions on the runtime environment file.
5. Nagios monitors Polaris HTTP availability on port 3000.

## Project Structure

```text
polaris-devops/
├── app/
│   ├── Dockerfile
│   └── Polaris application source
├── terraform/
│   ├── main.tf
│   └── .terraform.lock.hcl
├── ansible/
│   └── playbooks/
│       └── deploy-polaris.yml
├── puppet/
│   └── manifests/
│       └── polaris.pp
├── nagios/
│   └── configs/
│       └── polaris.cfg
├── scripts/
├── polaris-runtime.env
└── README.md
```

## Implementation and Execution

### 1. Terraform

Initialise and validate Terraform:

```bash
cd terraform
terraform init
terraform validate
terraform plan
terraform apply
```

Terraform provisions the Docker network used by Polaris.

### 2. Docker

Build the application image from the application directory:

```bash
cd app
docker build \
  --build-arg NEXT_PUBLIC_CONVEX_URL="your-convex-deployment-url" \
  --build-arg NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="your-clerk-publishable-key" \
  -t polaris-devops-app:local .
```

### 3. Ansible

Activate the Python virtual environment and deploy Polaris:

```bash
cd ~/projects/polaris-devops
source .venv/bin/activate
ansible-playbook ansible/playbooks/deploy-polaris.yml
```

Ansible manages the application container, network attachment, restart policy, and runtime environment file.

### 4. Puppet

Apply the configuration manifest:

```bash
sudo puppet apply puppet/manifests/polaris.pp
```

Puppet enforces ownership and restrictive `0600` permissions on the runtime environment file.

### 5. Nagios

Validate the Nagios configuration:

```bash
sudo nagios4 -v /etc/nagios4/nagios.cfg
```

Restart Nagios after configuration changes:

```bash
sudo systemctl restart nagios4
```

The Polaris HTTP check uses:

```bash
/usr/lib/nagios/plugins/check_http -H 127.0.0.1 -p 3000
```

The Nagios web interface is available at:

`http://localhost/nagios4/`

## Verification Results

The following checks have been performed:

- Terraform successfully created the Docker network.
- Docker successfully built the Polaris application image.
- Ansible successfully deployed the Polaris container.
- Ansible reported `changed=0` on a subsequent deployment run.
- Puppet detected incorrect file permissions and restored `0600`.
- Nagios successfully validated its configuration with zero warnings and zero errors.
- Nagios reported the Polaris HTTP availability check as OK.
- The deployed Polaris application returned HTTP `200 OK`.

## Security Considerations

- Runtime credentials are stored outside the application build directory.
- The runtime environment file is protected with `0600` permissions.
- Server-side secrets are not passed as Docker build arguments.
- Sensitive environment files and Terraform state should not be committed to version control.

## Conclusion

This project demonstrates how infrastructure provisioning, automated deployment, configuration enforcement, and application monitoring can work together in a local DevOps environment.
