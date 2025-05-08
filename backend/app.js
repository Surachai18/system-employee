require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { getAllEmployees, getEmployeeById, addEmployee, updateEmployee, deleteEmployee } = require('./routes/employee');

const app = express();

app.use(cors({ origin: '*' })); // อนุญาตทุก origin เพื่อแก้ปัญหา CORS
app.use(express.json());

app.get('/api/employees', async(req, res) => {
    console.log('GET /api/employees called');
    try {
        const employees = await getAllEmployees();
        res.json(employees);
    } catch (err) {
        console.error('Error in /api/employees:', err);
        res.status(500).json({ error: 'Failed to fetch employees', details: err.message });
    }
});

app.get('/api/employees/:id', async(req, res) => {
    console.log(`GET /api/employees/${req.params.id} called`);
    try {
        const employee = await getEmployeeById(req.params.id);
        if (!employee) return res.status(404).json({ error: 'Employee not found' });
        res.json(employee);
    } catch (err) {
        console.error('Error in /api/employees/:id:', err);
        res.status(500).json({ error: 'Failed to fetch employee', details: err.message });
    }
});

app.post('/api/employees', async(req, res) => {
    console.log('POST /api/employees called with body:', req.body);
    try {
        await addEmployee(req.body);
        res.status(201).json({ message: 'Employee added' });
    } catch (err) {
        console.error('Error in /api/employees POST:', err);
        res.status(500).json({ error: 'Failed to add employee', details: err.message });
    }
});

app.put('/api/employees/:id', async(req, res) => {
    console.log(`PUT /api/employees/${req.params.id} called with body:`, req.body);
    try {
        await updateEmployee(req.params.id, req.body);
        res.json({ message: 'Employee updated' });
    } catch (err) {
        console.error('Error in /api/employees/:id PUT:', err);
        res.status(500).json({ error: 'Failed to update employee', details: err.message });
    }
});

app.delete('/api/employees/:id', async(req, res) => {
    console.log(`DELETE /api/employees/${req.params.id} called`);
    try {
        await deleteEmployee(req.params.id);
        res.json({ message: 'Employee deleted' });
    } catch (err) {
        console.error('Error in /api/employees/:id DELETE:', err);
        res.status(500).json({ error: 'Failed to delete employee', details: err.message });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});