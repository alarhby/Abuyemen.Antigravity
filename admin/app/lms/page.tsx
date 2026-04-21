"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LmsAdminPage() {
  const [activeTab, setActiveTab] = useState<'courses' | 'institutes'>('courses');
  
  // Courses state
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  
  // Institutes state
  const [institutes, setInstitutes] = useState<any[]>([]);
  
  // Modals
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [currentReceipt, setCurrentReceipt] = useState('');
  const [currentRegId, setCurrentRegId] = useState('');

  const [createCourseOpen, setCreateCourseOpen] = useState(false);
  const [createInstituteOpen, setCreateInstituteOpen] = useState(false);

  // Forms
  const [courseForm, setCourseForm] = useState({ title: '', price: '', maxSeats: '' });
  const [instituteForm, setInstituteForm] = useState({ name: '', phone: '' });

  // Dummy fetch (replace with real API call)
  useEffect(() => {
    // Simulated fetch courses
    setCourses([
      { id: '1', title: 'IELTS Prep', price: 500, bookedSeats: 15, maxSeats: 20 },
      { id: '2', title: 'React Native Masterclass', price: 1000, bookedSeats: 8, maxSeats: 30 },
    ]);
    
    // Simulated fetch institutes
    setInstitutes([
      { id: 'inst_1', name: 'Al-Rowad Institute', phone: '0501234567', isVerified: true },
      { id: 'inst_2', name: 'Future Tech Academy', phone: '0509876543', isVerified: false },
    ]);
  }, []);

  const loadStudents = (courseId: string) => {
    setLoadingStudents(true);
    setSelectedCourse(courseId);
    // Simulated fetch
    setTimeout(() => {
      setStudents([
        { id: '101', userName: 'Ahmed Ali', beneficiaryName: '', phone: '0500000001', status: 'Pending', receiptUrl: null },
        { id: '102', userName: 'Mohammed', beneficiaryName: 'Sara (Sister)', phone: '0500000002', status: 'Under_Review', receiptUrl: 'https://via.placeholder.com/400x600?text=Receipt' },
        { id: '103', userName: 'Khaled', beneficiaryName: '', phone: '0500000003', status: 'Paid', receiptUrl: 'https://via.placeholder.com/400x600?text=Receipt' },
      ]);
      setLoadingStudents(false);
    }, 500);
  };

  const openReceipt = (url: string, regId: string) => {
    setCurrentReceipt(url);
    setCurrentRegId(regId);
    setReceiptModalOpen(true);
  };

  const confirmPayment = () => {
    // Real API call: PATCH /api/v1/registrations/:id/status
    setStudents(prev => prev.map(s => s.id === currentRegId ? { ...s, status: 'Paid' } : s));
    setReceiptModalOpen(false);
  };

  const rejectPayment = () => {
    setStudents(prev => prev.map(s => s.id === currentRegId ? { ...s, status: 'Rejected' } : s));
    setReceiptModalOpen(false);
  };

  const handleCreateCourse = () => {
    // Call API here
    const newCourse = {
      id: Math.random().toString(),
      title: courseForm.title,
      price: Number(courseForm.price),
      bookedSeats: 0,
      maxSeats: Number(courseForm.maxSeats)
    };
    setCourses([...courses, newCourse]);
    setCreateCourseOpen(false);
    setCourseForm({ title: '', price: '', maxSeats: '' });
  };

  const handleCreateInstitute = () => {
    // Call API here
    const newInst = {
      id: Math.random().toString(),
      name: instituteForm.name,
      phone: instituteForm.phone,
      isVerified: true
    };
    setInstitutes([...institutes, newInst]);
    setCreateInstituteOpen(false);
    setInstituteForm({ name: '', phone: '' });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-3xl font-bold">Abu Yemen Academy (LMS)</h1>
        
        <div className="flex items-center gap-2">
          <Button 
            variant={activeTab === 'courses' ? 'default' : 'outline'}
            onClick={() => setActiveTab('courses')}
          >
            Courses Management
          </Button>
          <Button 
            variant={activeTab === 'institutes' ? 'default' : 'outline'}
            onClick={() => setActiveTab('institutes')}
          >
            Institutes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">15,500 SAR</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Courses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{courses.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Registered Institutes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{institutes.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* COURSES TAB */}
      {activeTab === 'courses' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="col-span-1 border rounded-lg p-4 bg-card flex flex-col h-full">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-semibold">Your Courses</h2>
              <Button size="sm" onClick={() => setCreateCourseOpen(true)}>+</Button>
            </div>
            <div className="space-y-2 flex-1 overflow-auto">
              {courses.map((c: any) => (
                <Button 
                  key={c.id} 
                  variant={selectedCourse === c.id ? "default" : "outline"} 
                  className="w-full justify-start text-left h-auto py-3"
                  onClick={() => loadStudents(c.id)}
                >
                  <div className="flex flex-col items-start w-full">
                    <span className="font-semibold whitespace-normal">{c.title}</span>
                    <span className="text-xs opacity-70 mt-1">{c.bookedSeats}/{c.maxSeats} Seats • {c.price} SAR</span>
                  </div>
                </Button>
              ))}
              {courses.length === 0 && <p className="text-sm text-muted-foreground">No courses found.</p>}
            </div>
          </div>

          <div className="col-span-3">
            <Card className="h-full min-h-[400px]">
              <CardHeader>
                <CardTitle>Student Management</CardTitle>
              </CardHeader>
              <CardContent>
                {!selectedCourse ? (
                  <div className="flex items-center justify-center h-48 text-muted-foreground">
                    Select a course to view students
                  </div>
                ) : loadingStudents ? (
                  <div className="flex items-center justify-center h-48">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Student Name</TableHead>
                          <TableHead>Beneficiary</TableHead>
                          <TableHead>Phone</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {students.map((student: any) => (
                          <TableRow key={student.id}>
                            <TableCell className="font-medium">{student.userName}</TableCell>
                            <TableCell>{student.beneficiaryName || '-'}</TableCell>
                            <TableCell>{student.phone}</TableCell>
                            <TableCell>
                              <Badge 
                                variant={
                                  student.status === 'Paid' ? 'default' : 
                                  student.status === 'Under_Review' ? 'secondary' : 
                                  student.status === 'Rejected' ? 'destructive' : 'outline'
                                }
                                className={student.status === 'Paid' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}
                              >
                                {student.status.replace('_', ' ')}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {student.receiptUrl ? (
                                <Button size="sm" variant="outline" onClick={() => openReceipt(student.receiptUrl, student.id)}>
                                  View Receipt
                                </Button>
                              ) : (
                                <span className="text-xs text-muted-foreground">No Receipt</span>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                        {students.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                              No students registered yet.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* INSTITUTES TAB */}
      {activeTab === 'institutes' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Institutes Directory</CardTitle>
            <Button onClick={() => setCreateInstituteOpen(true)}>+ Add Institute</Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Institute Name</TableHead>
                  <TableHead>Phone / Contact</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {institutes.map((inst: any) => (
                  <TableRow key={inst.id}>
                    <TableCell className="font-bold">{inst.name}</TableCell>
                    <TableCell>{inst.phone}</TableCell>
                    <TableCell>
                      {inst.isVerified ? (
                        <Badge className="bg-emerald-500">Verified</Badge>
                      ) : (
                        <Badge variant="secondary">Pending</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">Edit</Button>
                    </TableCell>
                  </TableRow>
                ))}
                {institutes.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                      No institutes registered yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Modals */}
      <Dialog open={receiptModalOpen} onOpenChange={setReceiptModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Payment Receipt Preview</DialogTitle>
          </DialogHeader>
          <div className="flex justify-center p-4">
            <img src={currentReceipt} alt="Receipt" className="max-h-[60vh] object-contain rounded-md border" />
          </div>
          <div className="flex justify-between gap-4 mt-4">
            <Button variant="destructive" className="flex-1" onClick={rejectPayment}>Reject</Button>
            <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={confirmPayment}>Confirm Payment</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={createCourseOpen} onOpenChange={setCreateCourseOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Course</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Course Title</Label>
              <Input 
                placeholder="e.g. Graphic Design Basics" 
                value={courseForm.title}
                onChange={(e) => setCourseForm({...courseForm, title: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Price (SAR)</Label>
                <Input 
                  type="number" 
                  placeholder="0 for free" 
                  value={courseForm.price}
                  onChange={(e) => setCourseForm({...courseForm, price: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Max Seats</Label>
                <Input 
                  type="number" 
                  placeholder="e.g. 30" 
                  value={courseForm.maxSeats}
                  onChange={(e) => setCourseForm({...courseForm, maxSeats: e.target.value})}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateCourseOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateCourse} disabled={!courseForm.title || !courseForm.price}>Create Course</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={createInstituteOpen} onOpenChange={setCreateInstituteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Institute</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Institute Name</Label>
              <Input 
                placeholder="e.g. Abu Yemen Academy HQ" 
                value={instituteForm.name}
                onChange={(e) => setInstituteForm({...instituteForm, name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label>Contact Phone / WhatsApp</Label>
              <Input 
                placeholder="e.g. +96650000000" 
                value={instituteForm.phone}
                onChange={(e) => setInstituteForm({...instituteForm, phone: e.target.value})}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateInstituteOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateInstitute} disabled={!instituteForm.name}>Add Institute</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
