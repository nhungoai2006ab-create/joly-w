---
name: IT Business Analyst AI Agent Setup
summary: "Workflow for an IT Business Analyst to set up and optimize AI agent (GitHub Copilot/Copilot Chat) in Visual Studio Code."
description: "Use when: setting up AI coding assistant in VS Code for business analysis workflows, defining prompts, and creating reusable templates. Best for IT Business Analyst role seeking workflow automation and standarization."
---

# IT Business Analyst AI Agent Setup Skill

Mục tiêu: Hướng dẫn IT Business Analyst cài đặt, cấu hình và sử dụng AI Agent trong VS Code (Copilot / Copilot Chat) ở mức tối ưu.

## 1. Chuẩn bị môi trường

- Kiểm tra VS Code đã cài không
- Đảm bảo mạng/Proxy cho phép truy cập `https://api.github.com` và `https://copilot-proxy.githubusercontent.com`
- Đăng nhập GitHub (account có Copilot subscription hoặc trial)

## 2. Cài extension cần thiết

1. Mở Extensions (Ctrl+Shift+X).
2. Search và cài: `GitHub Copilot`, `GitHub Copilot Chat`.
3. Optional: `Copilot Labs`, `Prettier`, `ESLint`, `GitLens`.

## 3. Cấu hình tối ưu cho role BA

- `Copilot: Enable` = true
- `Copilot: Editor Completions` = true
- `Copilot: Chat` = true
- `Editor › Quick Suggestions` = true
- `Editor › Format On Save` = true (nếu team dùng)

## 4. Quy trình dùng (workflow)

### 4.1 Requirement-gathering

1. Mở file nghiệp vụ (requirement doc, user story, wireframe) trong VS Code.
2. Dùng Command Palette (Ctrl+Shift+P) chọn `GitHub Copilot Chat: Open Chat`.
3. Prompt mẫu:
   - "As an IT Business Analyst, write a summary of this feature and list business goals & acceptance criteria based on [context]."
   - "Extract stakeholder needs, assumptions, constraints, và KPI từ text sau: ..."
4. Kiểm tra kết quả, bổ sung chính xác yêu cầu.

### 4.2 User story → test cases

1. Mở user story hiện có hoặc tạo mới.
2. Dùng Copilot Chat prompt:
   - "Convert this user story into given/when/then BDD scenarios and technical acceptance tests."
   - "Generate test cases (unit/integration) theo acceptance criteria sau: ..."
3. Lồng thêm details:
   - endpoints API, validation rules, permission rules, error handling.
4. Review và đánh dấu gamma

### 4.3 Kết nối workflow

- Yêu cầu từ 4.1 chuyển vào 4.2 để tạo script test + tiêu chí QA.
- Lặp nhanh: refine prompt sau mỗi lần review stakeholder.

## 5. Kiểm tra chất lượng và phiên

- Kiểm tra các phần:
  - Dịch nhiệm vụ thành user stories rõ ràng
  - Tạo được tiêu chí chấp nhận (AC)
  - Phân tích rủi ro & giả định
  - Tạo test case sơ bộ
- Đánh giá:
  - Có ít nhất 3 acceptance criteria
  - Output dễ hiểu với stakeholders
  - Mã (nếu có) qua lint + unit test

## 6. Ghi nhớ và tái sử dụng

- Lưu prompt mẫu vào `it-business-analyst.prompts.md` (workspace hoặc user folder)
- Tạo checklist trong tài liệu dự án

## 7. Branch logic (kịch bản)

- Nếu chưa có Copilot license: chuyển sang `GitHub Codespaces + GPT` hoặc `ChatGPT` trên browser.
- Nếu tính năng code review: dùng `Copilot Chat` hỏi "review code for security and performance".
- Nếu cần báo cáo: dùng prompt "Generate executive summary and implementation risks".

## 8. Ví dụ prompt thử

- "/todo: summarize feature requirements from this text"
- "/todo: generate a table of key metrics and acceptance criteria for a user story"
- "/todo: output risk matrix for this change request"

---

### Cách dùng
1. Mở Copilot Chat
2. Gõ /todo + prompt mẫu
3. Rà sửa và xác thực với stakeholders
