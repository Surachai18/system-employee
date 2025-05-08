document.addEventListener('DOMContentLoaded', function() {
    const menuItems = document.querySelectorAll('.menu li a');
    const sections = document.querySelectorAll('.section');
    const totalEmployeesEl = document.getElementById('total-employees');
    const totalSalaryEl = document.getElementById('total-salary');
    const newEmployeesEl = document.getElementById('new-employees');
    const employeesTable = document.getElementById('employees-table').querySelector('tbody');
    const employeeForm = document.getElementById('employee-form');
    const calcEmpIdSelect = document.getElementById('calc-emp-id');
    const calculateBtn = document.getElementById('calculate-btn');
    const editModal = document.getElementById('edit-modal');
    const closeModalBtns = document.querySelectorAll('.close-modal');
    const updateEmployeeBtn = document.getElementById('update-employee');
    const addEmployeeBtn = document.getElementById('add-employee-btn');
    const printSlipBtn = document.getElementById('print-slip');

    async function fetchEmployees() {
        try {
            console.log('Fetching employees from http://localhost:5000/api/employees');
            const response = await fetch('http://localhost:5000/api/employees');
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const employees = await response.json();
            console.log('Employees fetched:', employees);
            updateStats(employees);
            renderEmployeesTable(employees);
            populateCalculatorDropdown(employees);
        } catch (err) {
            console.error('Error fetching employees:', err);
            alert('ไม่สามารถดึงข้อมูลพนักงานได้: ' + err.message);
        }
    }

    function updateStats(employees) {
        totalEmployeesEl.textContent = employees.length;
        console.log('Salaries:', employees.map(emp => emp.salary));
        const totalSalary = employees.reduce((sum, emp) => {
            const salary = parseFloat(emp.salary); // แปลงเป็น number
            console.log(`Adding salary: ${salary}`);
            return sum + salary;
        }, 0);
        console.log('Total salary:', totalSalary);
        totalSalaryEl.textContent = totalSalary.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        const currentMonth = new Date().getMonth();
        const newEmployees = employees.filter(emp => {
            const empMonth = new Date(emp.start_date).getMonth();
            return empMonth === currentMonth;
        });
        newEmployeesEl.textContent = newEmployees.length;
    }

    function renderEmployeesTable(employees) {
        employeesTable.innerHTML = '';
        employees.forEach(emp => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${emp.emp_id}</td>
                <td>${emp.firstname} ${emp.lastname}</td>
                <td>${translatePosition(emp.position)}</td>
                <td>${translateDepartment(emp.department)}</td>
                <td>${parseFloat(emp.salary).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                <td>${formatDate(emp.start_date)}</td>
                <td>
                    <button class="btn btn-primary btn-sm edit-btn" data-id="${emp.emp_id}">
                        <i class="fas fa-edit"></i> แก้ไข
                    </button>
                    <button class="btn btn-danger btn-sm delete-btn" data-id="${emp.emp_id}">
                        <i class="fas fa-trash"></i> ลบ
                    </button>
                </td>
            `;
            employeesTable.appendChild(row);
        });

        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const empId = this.getAttribute('data-id');
                openEditModal(empId);
            });
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const empId = this.getAttribute('data-id');
                deleteEmployee(empId);
            });
        });
    }

    function translatePosition(position) {
        const positions = {
            'Manager': 'ผู้จัดการ',
            'Developer': 'โปรแกรมเมอร์',
            'Designer': 'นักออกแบบ',
            'Accountant': 'นักบัญชี'
        };
        return positions[position] || position;
    }

    function translateDepartment(department) {
        const departments = {
            'IT': 'เทคโนโลยีสารสนเทศ',
            'HR': 'ทรัพยากรบุคคล',
            'Finance': 'การเงิน',
            'Marketing': 'การตลาด'
        };
        return departments[department] || department;
    }

    function formatDate(dateString) {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('th-TH', options);
    }

    async function addEmployee(e) {
        e.preventDefault();
        const newEmployee = {
            emp_id: document.getElementById('emp-id').value,
            firstname: document.getElementById('firstname').value,
            lastname: document.getElementById('lastname').value,
            position: document.getElementById('position').value,
            department: document.getElementById('department').value,
            salary: parseFloat(document.getElementById('salary').value),
            start_date: document.getElementById('start-date').value
        };
        console.log('Adding employee:', newEmployee);
        try {
            const response = await fetch('http://localhost:5000/api/employees', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newEmployee)
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
            }
            alert('เพิ่มพนักงานสำเร็จ');
            employeeForm.reset();
            switchSection('employees');
            fetchEmployees();
        } catch (err) {
            console.error('Error adding employee:', err);
            alert(`ไม่สามารถเพิ่มพนักงานได้: ${err.message}`);
        }
    }

    async function openEditModal(empId) {
        try {
            console.log(`Fetching employee ${empId}`);
            const response = await fetch(`http://localhost:5000/api/employees/${empId}`);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const employee = await response.json();
            console.log('Employee for edit:', employee);
            const form = document.getElementById('edit-employee-form');
            form.innerHTML = `
                <div class="form-group">
                    <label for="edit-emp-id-display">รหัสพนักงาน</label>
                    <input type="text" id="edit-emp-id-display" value="${employee.emp_id}" disabled>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="edit-firstname">ชื่อ</label>
                        <input type="text" id="edit-firstname" value="${employee.firstname}" required>
                    </div>
                    <div class="form-group">
                        <label for="edit-lastname">นามสกุล</label>
                        <input type="text" id="edit-lastname" value="${employee.lastname}" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="edit-position">ตำแหน่ง</label>
                        <select id="edit-position" required>
                            <option value="Manager" ${employee.position === 'Manager' ? 'selected' : ''}>ผู้จัดการ</option>
                            <option value="Developer" ${employee.position === 'Developer' ? 'selected' : ''}>โปรแกรมเมอร์</option>
                            <option value="Designer" ${employee.position === 'Designer' ? 'selected' : ''}>นักออกแบบ</option>
                            <option value="Accountant" ${employee.position === 'Accountant' ? 'selected' : ''}>นักบัญชี</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="edit-department">แผนก</label>
                        <select id="edit-department" required>
                            <option value="IT" ${employee.department === 'IT' ? 'selected' : ''}>เทคโนโลยีสารสนเทศ</option>
                            <option value="HR" ${employee.department === 'HR' ? 'selected' : ''}>ทรัพยากรบุคคล</option>
                            <option value="Finance" ${employee.department === 'Finance' ? 'selected' : ''}>การเงิน</option>
                            <option value="Marketing" ${employee.department === 'Marketing' ? 'selected' : ''}>การตลาด</option>
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="edit-salary">เงินเดือน</label>
                        <input type="number" id="edit-salary" value="${employee.salary}" required>
                    </div>
                    <div class="form-group">
                        <label for="edit-start-date">วันที่เริ่มงาน</label>
                        <input type="date" id="edit-start-date" value="${employee.start_date}" required>
                    </div>
                </div>
            `;
            document.getElementById('edit-emp-id').value = empId;
            editModal.style.display = 'flex';
        } catch (err) {
            console.error('Error fetching employee:', err);
            alert('ไม่สามารถดึงข้อมูลพนักงานได้: ' + err.message);
        }
    }

    async function updateEmployee() {
        const empId = document.getElementById('edit-emp-id').value;
        const updatedEmployee = {
            emp_id: empId,
            firstname: document.getElementById('edit-firstname').value,
            lastname: document.getElementById('edit-lastname').value,
            position: document.getElementById('edit-position').value,
            department: document.getElementById('edit-department').value,
            salary: parseFloat(document.getElementById('edit-salary').value),
            start_date: document.getElementById('edit-start-date').value
        };
        console.log('Updating employee:', updatedEmployee);
        try {
            const response = await fetch(`http://localhost:5000/api/employees/${empId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedEmployee)
            });
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            alert('อัปเดตพนักงานสำเร็จ');
            closeEditModal();
            fetchEmployees();
        } catch (err) {
            console.error('Error updating employee:', err);
            alert('ไม่สามารถอัปเดตพนักงานได้: ' + err.message);
        }
    }

    function closeEditModal() {
        editModal.style.display = 'none';
    }

    async function deleteEmployee(empId) {
        if (!confirm('คุณแน่ใจว่าต้องการลบพนักงานนี้?')) return;
        console.log(`Deleting employee ${empId}`);
        try {
            const response = await fetch(`http://localhost:5000/api/employees/${empId}`, {
                method: 'DELETE'
            });
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            alert('ลบพนักงานสำเร็จ');
            fetchEmployees();
        } catch (err) {
            console.error('Error deleting employee:', err);
            alert('ไม่สามารถลบพนักงานได้: ' + err.message);
        }
    }

    function populateCalculatorDropdown(employees) {
        calcEmpIdSelect.innerHTML = '<option value="">เลือกพนักงาน</option>';
        employees.forEach(emp => {
            const option = document.createElement('option');
            option.value = emp.emp_id;
            option.textContent = `${emp.emp_id} - ${emp.firstname} ${emp.lastname}`;
            calcEmpIdSelect.appendChild(option);
        });
    }

    async function calculateSalary() {
        const empId = calcEmpIdSelect.value;
        if (!empId) {
            alert('กรุณาเลือกพนักงานก่อน');
            return;
        }
        console.log(`Calculating salary for ${empId}`);
        try {
            const response = await fetch(`http://localhost:5000/api/employees/${empId}`);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const employee = await response.json();
            const workDays = parseInt(document.getElementById('work-days').value) || 22;
            const otHours = parseInt(document.getElementById('ot-hours').value) || 0;
            const bonus = parseInt(document.getElementById('bonus').value) || 0;
            const deductions = parseInt(document.getElementById('deductions').value) || 0;
            const dailyRate = employee.salary / 22;
            const actualSalary = dailyRate * workDays;
            const otRate = dailyRate / 8 * 1.5;
            const otAmount = otHours * otRate;
            const totalAmount = actualSalary + otAmount + bonus - deductions;
            document.getElementById('base-salary').textContent = actualSalary.toLocaleString('th-TH', { minimumFractionDigits: 2 });
            document.getElementById('ot-amount').textContent = otAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 });
            document.getElementById('bonus-amount').textContent = bonus.toLocaleString('th-TH', { minimumFractionDigits: 2 });
            document.getElementById('deductions-amount').textContent = deductions.toLocaleString('th-TH', { minimumFractionDigits: 2 });
            document.getElementById('total-amount').textContent = totalAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 });
        } catch (err) {
            console.error('Error calculating salary:', err);
            alert('ไม่สามารถคำนวณเงินเดือนได้: ' + err.message);
        }
    }

    async function printSalarySlip() {
        const empId = calcEmpIdSelect.value;
        if (!empId) {
            alert('กรุณาเลือกพนักงานก่อน');
            return;
        }
        console.log(`Printing salary slip for ${empId}`);
        try {
            const response = await fetch(`http://localhost:5000/api/employees/${empId}`);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const employee = await response.json();
            const workDays = parseInt(document.getElementById('work-days').value) || 22;
            const otHours = parseInt(document.getElementById('ot-hours').value) || 0;
            const bonus = parseInt(document.getElementById('bonus').value) || 0;
            const deductions = parseInt(document.getElementById('deductions').value) || 0;
            const dailyRate = employee.salary / 22;
            const actualSalary = dailyRate * workDays;
            const otRate = dailyRate / 8 * 1.5;
            const otAmount = otHours * otRate;
            const totalAmount = actualSalary + otAmount + bonus - deductions;
            const printWindow = window.open('', '', 'width=600,height=600');
            printWindow.document.write(`
                <!DOCTYPE html>
                <html lang="th">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>สลิปเงินเดือน ${employee.emp_id}</title>
                    <link href="https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500&display=swap" rel="stylesheet">
                    <style>
                        body { font-family: 'Kanit', sans-serif; padding: 20px; }
                        .slip-container { max-width: 500px; margin: 0 auto; border: 1px solid #ddd; padding: 20px; }
                        .slip-header { text-align: center; margin-bottom: 20px; }
                        .slip-details { margin-bottom: 20px; }
                        .slip-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                        .slip-table th, .slip-table td { padding: 8px; text-align: left; border-bottom: 1px solid #ddd; }
                        .slip-total { font-weight: bold; text-align: right; }
                        .slip-footer { text-align: center; margin-top: 30px; }
                    </style>
                </head>
                <body>
                    <div class="slip-container">
                        <div class="slip-header">
                            <h2>บริษัท ตัวอย่าง จำกัด</h2>
                            <h3>สลิปเงินเดือน</h3>
                            <p>ประจำเดือน ${new Date().toLocaleDateString('th-TH', {month: 'long', year: 'numeric'})}</p>
                        </div>
                        <div class="slip-details">
                            <p><strong>รหัสพนักงาน:</strong> ${employee.emp_id}</p>
                            <p><strong>ชื่อ-สกุล:</strong> ${employee.firstname} ${employee.lastname}</p>
                            <p><strong>ตำแหน่ง:</strong> ${translatePosition(employee.position)}</p>
                            <p><strong>แผนก:</strong> ${translateDepartment(employee.department)}</p>
                        </div>
                        <table class="slip-table">
                            <tr>
                                <th>รายการ</th>
                                <th>จำนวน</th>
                                <th>เงิน (บาท)</th>
                            </tr>
                            <tr>
                                <td>เงินเดือนพื้นฐาน</td>
                                <td>${workDays} วัน</td>
                                <td>${actualSalary.toLocaleString('th-TH', {minimumFractionDigits: 2})}</td>
                            </tr>
                            <tr>
                                <td>ค่าล่วงเวลา (OT)</td>
                                <td>${otHours} ชั่วโมง</td>
                                <td>${otAmount.toLocaleString('th-TH', {minimumFractionDigits: 2})}</td>
                            </tr>
                            <tr>
                                <td>โบนัส</td>
                                <td>-</td>
                                <td>${bonus.toLocaleString('th-TH', {minimumFractionDigits: 2})}</td>
                            </tr>
                            <tr>
                                <td>หักอื่นๆ</td>
                                <td>-</td>
                                <td>${deductions.toLocaleString('th-TH', {minimumFractionDigits: 2})}</td>
                            </tr>
                            <tr class="slip-total">
                                <td colspan="2">รวมรับ</td>
                                <td>${totalAmount.toLocaleString('th-TH', {minimumFractionDigits: 2})}</td>
                            </tr>
                        </table>
                        <div class="slip-footer">
                            <p>วันที่ออกสลิป: ${new Date().toLocaleDateString('th-TH')}</p>
                            <p>_________________________</p>
                            <p>ผู้รับเงิน</p>
                        </div>
                    </div>
                    <script>
                        window.onload = function() {
                            setTimeout(function() {
                                window.print();
                                window.close();
                            }, 500);
                        };
                    </script>
                </body>
                </html>
            `);
            printWindow.document.close();
        } catch (err) {
            console.error('Error printing salary slip:', err);
            alert('ไม่สามารถพิมพ์สลิปเงินเดือนได้: ' + err.message);
        }
    }

    function switchSection(sectionId) {
        sections.forEach(section => {
            section.classList.remove('active');
            if (section.id === sectionId) {
                section.classList.add('active');
            }
        });
        menuItems.forEach(item => {
            item.parentElement.classList.remove('active');
            if (item.getAttribute('href') === `#${sectionId}`) {
                item.parentElement.classList.add('active');
            }
        });
    }

    menuItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionId = this.getAttribute('href').substring(1);
            switchSection(sectionId);
        });
    });

    employeeForm.addEventListener('submit', addEmployee);
    calculateBtn.addEventListener('click', calculateSalary);
    printSlipBtn.addEventListener('click', printSalarySlip);
    updateEmployeeBtn.addEventListener('click', updateEmployee);
    closeModalBtns.forEach(btn => {
        btn.addEventListener('click', closeEditModal);
    });

    addEmployeeBtn.addEventListener('click', function() {
        switchSection('add-employee');
    });

    fetchEmployees();
    switchSection('dashboard');
});