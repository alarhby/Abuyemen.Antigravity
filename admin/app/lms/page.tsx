"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiService } from "@/lib/api";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export default function LmsAdminPage() {
  const [activeTab, setActiveTab] = useState<'courses' | 'institutes'>('courses');
  
  // Courses state
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  
  // Institutes state
  const [institutes, setInstitutes] = useState<any[]>([]);
  
  // Users/Teachers state
  const [teachers, setTeachers] = useState<any[]>([]); // To list potential teachers

  // Modals
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [currentReceipt, setCurrentReceipt] = useState('');
  const [currentRegId, setCurrentRegId] = useState('');

  const [createCourseOpen, setCreateCourseOpen] = useState(false);
  const [createInstituteOpen, setCreateInstituteOpen] = useState(false);

  // Forms
  const [courseForm, setCourseForm] = useState({ 
    title: '', description: '', requirements: '', price: '', maxSeats: '', 
    startDate: '', endDate: '', meetingLink: '', instituteId: '', teacherId: '' 
  });
  
  const [instituteForm, setInstituteForm] = useState({ 
    name: '', logoUrl: '', description: '', address: '', location: '', 
    registrationContact: '', complaintsContact: '', collectionContact: '' 
  });

  // Fetch real data
  const fetchData = async () => {
    try {
      // Assuming apiService.get has absolute paths or base URL is configured
      const coursesRes = await apiService.get('/v1/courses');
      setCourses(coursesRes || []);
      
      const institutesRes = await apiService.get('/v1/institutes');
      setInstitutes(institutesRes || []);

      // Fetch teachers (users with specific roles or all users for now)
      // If /admin/users exists, we might hit that, but let's just make an optimistic call:
      const usersRes = await apiService.get('/users').catch(() => []);
      setTeachers(usersRes?.data || usersRes || []);

    } catch (error) {
      console.error('Failed to load LMS data', error);
      toast.error('Failed to load LMS data');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const loadStudents = async (courseId: string) => {
    setLoadingStudents(true);
    setSelectedCourse(courseId);
    try {
      const res = await apiService.get(`/v1/institutes/students?courseId=${courseId}`);
      // The backend returns an array of registrations with populated user fields
      setStudents(res || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load students');
    } finally {
      setLoadingStudents(false);
    }
  };

  const openReceipt = (url: string, regId: string) => {
    setCurrentReceipt(url);
    setCurrentRegId(regId);
    setReceiptModalOpen(true);
  };

  const confirmPayment = async () => {
    try {
      await apiService.patch(`/v1/registrations/${currentRegId}/status`, { status: 'Paid' });
      setStudents(prev => prev.map(s => s.id === currentRegId ? { ...s, paymentStatus: 'Paid' } : s));
      setReceiptModalOpen(false);
      toast.success('Payment Confirmed');
    } catch (err) {
      toast.error('Failed to confirm payment');
    }
  };

  const rejectPayment = async () => {
    try {
      await apiService.patch(`/v1/registrations/${currentRegId}/status`, { status: 'Rejected' });
      setStudents(prev => prev.map(s => s.id === currentRegId ? { ...s, paymentStatus: 'Rejected' } : s));
      setReceiptModalOpen(false);
      toast.success('Payment Rejected');
    } catch (err) {
      toast.error('Failed to reject payment');
    }
  };

  const handleCreateCourse = async () => {
    try {
      const payload = {
        title: courseForm.title,
        description: courseForm.description,
        requirements: courseForm.requirements,
        price: Number(courseForm.price),
        maxSeats: Number(courseForm.maxSeats),
        startDate: courseForm.startDate,
        endDate: courseForm.endDate,
        meetingLink: courseForm.meetingLink,
        instituteId: courseForm.instituteId,
        teacherId: courseForm.teacherId || null,
      };
      
      await apiService.post('/v1/courses', payload);
      toast.success('Course created successfully!');
      setCreateCourseOpen(false);
      setCourseForm({ title: '', description: '', requirements: '', price: '', maxSeats: '', startDate: '', endDate: '', meetingLink: '', instituteId: '', teacherId: '' });
      fetchData(); // reload
    } catch (err) {
      toast.error('Failed to create course');
    }
  };

  const handleCreateInstitute = async () => {
    try {
      await apiService.post('/v1/institutes', instituteForm);
      toast.success('Institute added successfully!');
      setCreateInstituteOpen(false);
      setInstituteForm({ name: '', logoUrl: '', description: '', address: '', location: '', registrationContact: '', complaintsContact: '', collectionContact: '' });
      fetchData(); // reload
    } catch (err) {
      toast.error('Failed to add institute');
    }
  };

  return (
    <div className="p-6 space-y-6 pb-24">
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
            {/* Hardcoded for now until we build a real stats endpoint */}
            <div className="text-2xl font-bold">-- SAR</div>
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
          <div className="col-span-1 border rounded-lg p-4 bg-card flex flex-col max-h-[70vh]">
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
                    <span className="text-xs opacity-70 mt-1">
                      {c.institute?.name} • {c.bookedSeats}/{c.maxSeats} Seats
                    </span>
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
                        {students.map((reg: any) => (
                          <TableRow key={reg.id}>
                            <TableCell className="font-medium">{reg.user?.name || 'Unknown'}</TableCell>
                            <TableCell>{reg.beneficiaryName || '-'}</TableCell>
                            <TableCell>{reg.beneficiaryPhone || reg.user?.phone}</TableCell>
                            <TableCell>
                              <Badge 
                                variant={
                                  reg.paymentStatus === 'Paid' ? 'default' : 
                                  reg.paymentStatus === 'Under_Review' ? 'secondary' : 
                                  reg.paymentStatus === 'Rejected' ? 'destructive' : 'outline'
                                }
                                className={reg.paymentStatus === 'Paid' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}
                              >
                                {reg.paymentStatus.replace('_', ' ')}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {reg.paymentReceiptUrl ? (
                                <Button size="sm" variant="outline" onClick={() => openReceipt(reg.paymentReceiptUrl, reg.id)}>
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
                  <TableHead>Logo</TableHead>
                  <TableHead>Institute Name</TableHead>
                  <TableHead>Registration Contact</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {institutes.map((inst: any) => (
                  <TableRow key={inst.id}>
                    <TableCell>
                      {inst.logoUrl ? (
                        <img src={inst.logoUrl} alt="Logo" className="w-10 h-10 rounded-full object-cover border" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold">
                          {inst.name.charAt(0)}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="font-bold">{inst.name}</TableCell>
                    <TableCell>{inst.registrationContact || '-'}</TableCell>
                    <TableCell className="max-w-[150px] truncate">{inst.address || '-'}</TableCell>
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
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No institutes registered yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* RECEIPT MODAL */}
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

      {/* CREATE COURSE MODAL */}
      <Dialog open={createCourseOpen} onOpenChange={setCreateCourseOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Course</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div className="space-y-2 col-span-1 md:col-span-2">
              <Label>Course Title <span className="text-red-500">*</span></Label>
              <Input 
                placeholder="e.g. Full Stack Bootcamp" 
                value={courseForm.title}
                onChange={(e) => setCourseForm({...courseForm, title: e.target.value})}
              />
            </div>
            
            <div className="space-y-2">
              <Label>Institute <span className="text-red-500">*</span></Label>
              <Select value={courseForm.instituteId} onValueChange={(val) => setCourseForm({...courseForm, instituteId: val})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Institute" />
                </SelectTrigger>
                <SelectContent>
                  {institutes.map(inst => (
                    <SelectItem key={inst.id} value={inst.id}>{inst.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Assigned Teacher</Label>
              <Select value={courseForm.teacherId} onValueChange={(val) => setCourseForm({...courseForm, teacherId: val})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Teacher (Optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="null_value">None</SelectItem>
                  {teachers.map((t: any) => (
                    <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Price (SAR) <span className="text-red-500">*</span></Label>
              <Input 
                type="number" 
                placeholder="0 for free" 
                value={courseForm.price}
                onChange={(e) => setCourseForm({...courseForm, price: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <Label>Max Seats <span className="text-red-500">*</span></Label>
              <Input 
                type="number" 
                placeholder="e.g. 30" 
                value={courseForm.maxSeats}
                onChange={(e) => setCourseForm({...courseForm, maxSeats: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input 
                type="datetime-local" 
                value={courseForm.startDate}
                onChange={(e) => setCourseForm({...courseForm, startDate: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <Label>End Date</Label>
              <Input 
                type="datetime-local" 
                value={courseForm.endDate}
                onChange={(e) => setCourseForm({...courseForm, endDate: e.target.value})}
              />
            </div>

            <div className="space-y-2 col-span-1 md:col-span-2">
              <Label>Live Meeting Link (Zoom/Meet)</Label>
              <Input 
                placeholder="https://zoom.us/j/..." 
                value={courseForm.meetingLink}
                onChange={(e) => setCourseForm({...courseForm, meetingLink: e.target.value})}
              />
            </div>

            <div className="space-y-2 col-span-1 md:col-span-2">
              <Label>Description</Label>
              <Textarea 
                placeholder="Detailed course description..." 
                value={courseForm.description}
                onChange={(e) => setCourseForm({...courseForm, description: e.target.value})}
              />
            </div>

            <div className="space-y-2 col-span-1 md:col-span-2">
              <Label>Requirements</Label>
              <Textarea 
                placeholder="Prerequisites and requirements..." 
                value={courseForm.requirements}
                onChange={(e) => setCourseForm({...courseForm, requirements: e.target.value})}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateCourseOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateCourse} disabled={!courseForm.title || !courseForm.price || !courseForm.instituteId || !courseForm.maxSeats}>
              Create Course
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* CREATE INSTITUTE MODAL */}
      <Dialog open={createInstituteOpen} onOpenChange={setCreateInstituteOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Institute</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div className="space-y-2 col-span-1 md:col-span-2">
              <Label>Institute Name <span className="text-red-500">*</span></Label>
              <Input 
                placeholder="e.g. Abu Yemen Academy HQ" 
                value={instituteForm.name}
                onChange={(e) => setInstituteForm({...instituteForm, name: e.target.value})}
              />
            </div>
            
            <div className="space-y-2 col-span-1 md:col-span-2">
              <Label>Logo URL</Label>
              <Input 
                placeholder="https://example.com/logo.png" 
                value={instituteForm.logoUrl}
                onChange={(e) => setInstituteForm({...instituteForm, logoUrl: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <Label>Registration Contact (WhatsApp/Phone) <span className="text-red-500">*</span></Label>
              <Input 
                placeholder="+966..." 
                value={instituteForm.registrationContact}
                onChange={(e) => setInstituteForm({...instituteForm, registrationContact: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <Label>Complaints Contact</Label>
              <Input 
                placeholder="+966..." 
                value={instituteForm.complaintsContact}
                onChange={(e) => setInstituteForm({...instituteForm, complaintsContact: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <Label>Collection Contact</Label>
              <Input 
                placeholder="+966..." 
                value={instituteForm.collectionContact}
                onChange={(e) => setInstituteForm({...instituteForm, collectionContact: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <Label>Location Coordinates</Label>
              <Input 
                placeholder="Lat, Lng" 
                value={instituteForm.location}
                onChange={(e) => setInstituteForm({...instituteForm, location: e.target.value})}
              />
            </div>

            <div className="space-y-2 col-span-1 md:col-span-2">
              <Label>Physical Address</Label>
              <Textarea 
                placeholder="Full physical address..." 
                value={instituteForm.address}
                onChange={(e) => setInstituteForm({...instituteForm, address: e.target.value})}
              />
            </div>

            <div className="space-y-2 col-span-1 md:col-span-2">
              <Label>Description</Label>
              <Textarea 
                placeholder="About the institute..." 
                value={instituteForm.description}
                onChange={(e) => setInstituteForm({...instituteForm, description: e.target.value})}
              />
            </div>

          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateInstituteOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateInstitute} disabled={!instituteForm.name || !instituteForm.registrationContact}>
              Add Institute
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
