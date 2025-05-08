const db = require('../config/db');

const getAllEmployees = async() => {
    try {
        const [results] = await db.query('SELECT * FROM employees');
        console.log('Fetched employees:', results);
        return results;
    } catch (err) {
        console.error('Error fetching employees:', err);
        throw err;
    }
};

const getEmployeeById = async(emp_id) => {
    try {
        const [results] = await db.query('SELECT * FROM employees WHERE emp_id = ?', [emp_id]);
        console.log(`Fetched employee ${emp_id}:`, results[0]);
        return results[0];
    } catch (err) {
        console.error('Error fetching employee:', err);
        throw err;
    }
};

const addEmployee = async(employee) => {
    try {
        const { emp_id, firstname, lastname, position, department, salary, start_date } = employee;
        await db.query(
            'INSERT INTO employees (emp_id, firstname, lastname, position, department, salary, start_date) VALUES (?, ?, ?, ?, ?, ?, ?)', [emp_id, firstname, lastname, position, department, salary, start_date]
        );
        console.log(`Added employee ${emp_id}`);
    } catch (err) {
        console.error('Error adding employee:', err);
        throw err;
    }
};

const updateEmployee = async(emp_id, employee) => {
    try {
        const { firstname, lastname, position, department, salary, start_date } = employee;
        await db.query(
            'UPDATE employees SET firstname = ?, lastname = ?, position = ?, department = ?, salary = ?, start_date = ? WHERE emp_id = ?', [firstname, lastname, position, department, salary, start_date, emp_id]
        );
        console.log(`Updated employee ${emp_id}`);
    } catch (err) {
        console.error('Error updating employee:', err);
        throw err;
    }
};

const deleteEmployee = async(emp_id) => {
    try {
        await db.query('DELETE FROM employees WHERE emp_id = ?', [emp_id]);
        console.log(`Deleted employee ${emp_id}`);
    } catch (err) {
        console.error('Error deleting employee:', err);
        throw err;
    }
};

module.exports = { getAllEmployees, getEmployeeById, addEmployee, updateEmployee, deleteEmployee };