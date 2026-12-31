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
  
  // Sub-tabs for selected course
  const [courseTab, setCourseTab] = useState<'students' | 'materials' | 'settings' | 'chat'>('students');

  // Course Details State
  const [students, setStudents] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [chats, setChats] = useState<any[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  
  // Institutes & Teachers state
  const [institutes, setInstitutes] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [stats, setStats] = useState({ totalRevenue: 0, activeCourses: 0, totalInstitutes: 0 });

  // Modals
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [currentReceipt, setCurrentReceipt] = useState('');
  const [currentRegId, setCurrentRegId] = useState('');

  const [createCourseOpen, setCreateCourseOpen] = useState(false);
  const [createInstituteOpen, setCreateInstituteOpen] = useState(false);
  const [editInstituteOpen, setEditInstituteOpen] = useState(false);
  const [editingInstituteId, setEditingInstituteId] = useState<string | null>(null);

  // Forms
  const [courseForm, setCourseForm] = useState({ 
    title: '', description: '', requirements: '', price: '', maxSeats: '', 
    startDate: '', endDate: '', meetingLink: '', instituteId: '', teacherId: '', teacherName: '' 
  });
  
  const [instituteForm, setInstituteForm] = useState({ 
    name: '', logoUrl: '', description: '', address: '', location: '', 
    registrationContact: '', complaintsContact: '', collectionContact: '' 
  });

  const [materialForm, setMaterialForm] = useState({ title: '', fileUrl: '', fileType: 'PDF' });
  const [uploadingMaterial, setUploadingMaterial] = useState(false);
  const [meetingLinkForm, setMeetingLinkForm] = useState('');
  const [chatMessageForm, setChatMessageForm] = useState('');

  // Fetch real data
  const fetchData = async () => {
    try {
      const coursesRes = await apiService.get('/v1/courses').catch(() => []);
      setCourses(coursesRes || []);
      
      const institutesRes = await apiService.get('/v1/institutes').catch(() => []);
      setInstitutes(institutesRes || []);
      
      const statsRes = await apiService.get('/v1/lms/stats').catch(() => ({ totalRevenue: 0, activeCourses: 0, totalInstitutes: 0 }));
      setStats(statsRes || { totalRevenue: 0, activeCourses: 0, totalInstitutes: 0 });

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

  useEffect(() => {
    if (selectedCourse) {
      const course = courses.find(c => c.id === selectedCourse);
      if (course) {
        setCourseForm({
          title: course.title || '',
          description: course.description || '',
          requirements: course.requirements || '',
          price: course.price?.toString() || '',
          maxSeats: course.maxSeats?.toString() || '',
          startDate: course.startDate ? new Date(course.startDate).toISOString().split('T')[0] : '',
          endDate: course.endDate ? new Date(course.endDate).toISOString().split('T')[0] : '',
          meetingLink: course.meetingLink || '',
          instituteId: course.instituteId || '',
          teacherId: course.teacherId || '',
          teacherName: course.teacherName || '',
        });
        setMeetingLinkForm(course.meetingLink || '');
      }
      fetchCourseDetails(selectedCourse);
    }
  }, [selectedCourse, courses]);

  const fetchCourseDetails = async (courseId: string) => {
    setLoadingDetails(true);
    try {
      // Load Students
      const resStudents = await apiService.get(`/v1/institutes/students?courseId=${courseId}`).catch(() => []);
      setStudents(resStudents || []);

      // Load Course Details (Materials & Link)
      const resCourse = await apiService.get(`/v1/courses/${courseId}`).catch(() => null);
      if (resCourse) {
        setMaterials(resCourse.materials || []);
        setMeetingLinkForm(resCourse.meetingLink || '');
      }

      // Load Chats
      const resChats = await apiService.get(`/v1/chats/${courseId}?userId=dummy-user-id`).catch(() => []);
      setChats(resChats || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load course details');
    } finally {
      setLoadingDetails(false);
    }
  };

  const openReceipt = (url: string, regId: string) => {
    setCurrentReceipt(url || '');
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

  const handleUpdateCourse = async () => {
    if (!selectedCourse) return;
    try {
      const payload = {
        ...courseForm,
        price: Number(courseForm.price),
        maxSeats: Number(courseForm.maxSeats),
        teacherId: courseForm.teacherId === 'null_value' ? null : courseForm.teacherId,
      };
      
      await apiService.patch(`/v1/courses/${selectedCourse}`, payload);
      toast.success('Course updated successfully!');
      fetchData();
    } catch (err) {
      toast.error('Failed to update course');
    }
  };

  const handleCreateInstitute = async () => {
    try {
      await apiService.post('/v1/institutes', { ...instituteForm, isVerified: true });
      toast.success('Institute added successfully!');
      setCreateInstituteOpen(false);
      setInstituteForm({ name: '', logoUrl: '', description: '', address: '', location: '', registrationContact: '', complaintsContact: '', collectionContact: '' });
      fetchData();
    } catch (err) {
      toast.error('Failed to add institute');
    }
  };

  const openEditInstitute = (inst: any) => {
    setEditingInstituteId(inst.id);
    setInstituteForm({
      name: inst.name || '',
      logoUrl: inst.logoUrl || '',
      description: inst.description || '',
      address: inst.address || '',
      location: inst.location || '',
      registrationContact: inst.registrationContact || '',
      complaintsContact: inst.complaintsContact || '',
      collectionContact: inst.collectionContact || '',
    });
    setEditInstituteOpen(true);
  };

  const handleUpdateInstitute = async () => {
    if (!editingInstituteId) return;
    try {
      await apiService.patch(`/v1/institutes/${editingInstituteId}`, instituteForm);
      toast.success('Institute updated successfully!');
      setEditInstituteOpen(false);
      setEditingInstituteId(null);
      setInstituteForm({ name: '', logoUrl: '', description: '', address: '', location: '', registrationContact: '', complaintsContact: '', collectionContact: '' });
      fetchData();
    } catch (err) {
      toast.error('Failed to update institute');
    }
  };

  const handleAddMaterial = async () => {
    if (!selectedCourse) return;
    try {
      await apiService.post(`/v1/courses/${selectedCourse}/materials`, materialForm);
      toast.success('Material added successfully!');
      setMaterialForm({ title: '', fileUrl: '', fileType: 'PDF' });
      // reload materials
      const resCourse = await apiService.get(`/v1/courses/${selectedCourse}`);
      setMaterials(resCourse?.materials || []);
    } catch (err) {
      toast.error('Failed to add material');
    }
  };

  const handleMaterialFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMaterial(true);
    try {
      const res = await apiService.uploadImage(file);
      setMaterialForm({ ...materialForm, fileUrl: res.url });
      toast.success('File uploaded successfully. Now click "Add Material".');
    } catch (err) {
      toast.error('Failed to upload file');
    } finally {
      setUploadingMaterial(false);
    }
  };

  const handleUpdateMeetingLink = async () => {
    if (!selectedCourse) return;
    try {
      await apiService.patch(`/v1/courses/${selectedCourse}/meeting-link`, { meetingLink: meetingLinkForm });
      toast.success('Meeting link updated!');
      fetchData();
    } catch (err) {
      toast.error('Failed to update meeting link');
    }
  };

  const handleSendChatMessage = async () => {
    if (!selectedCourse || !chatMessageForm.trim()) return;
    try {
      await apiService.post(`/v1/chats/${selectedCourse}`, { userId: 'dummy-user-id', message: chatMessageForm });
      setChatMessageForm('');
      // Reload chats
      const resChats = await apiService.get(`/v1/chats/${selectedCourse}?userId=dummy-user-id`).catch(() => []);
      setChats(resChats || []);
    } catch (err) {
      toast.error('Failed to send message');
    }
  };

  const handleCreateCourse = async () => {
    try {
      await apiService.post('/v1/courses', {
        ...courseForm,
        price: Number(courseForm.price),
        maxSeats: Number(courseForm.maxSeats),
        teacherId: courseForm.teacherId === 'null_value' ? null : courseForm.teacherId,
      });
      toast.success('Course created successfully!');
      setCreateCourseOpen(false);
      fetchData();
    } catch (err) {
      toast.error('Failed to create course');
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
            <div className="text-2xl font-bold">{stats.totalRevenue.toLocaleString()} SAR</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Active Courses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeCourses}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Institutes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalInstitutes}</div>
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
                  onClick={() => setSelectedCourse(c.id)}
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
            <Card className="h-full min-h-[500px]">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Course Details</CardTitle>
                {selectedCourse && (
                  <div className="flex space-x-2 rtl:space-x-reverse">
                    <Button variant={courseTab === 'students' ? 'default' : 'outline'} size="sm" onClick={() => setCourseTab('students')}>Students</Button>
                    <Button variant={courseTab === 'materials' ? 'default' : 'outline'} size="sm" onClick={() => setCourseTab('materials')}>Materials</Button>
                    <Button variant={courseTab === 'chat' ? 'default' : 'outline'} size="sm" onClick={() => setCourseTab('chat')}>Chat Room</Button>
                    <Button variant={courseTab === 'settings' ? 'default' : 'outline'} size="sm" onClick={() => setCourseTab('settings')}>Settings</Button>
                  </div>
                )}
              </CardHeader>
              <CardContent>
                {!selectedCourse ? (
                  <div className="flex items-center justify-center h-48 text-muted-foreground">
                    Select a course to view details
                  </div>
                ) : loadingDetails ? (
                  <div className="flex items-center justify-center h-48">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : (
                  <>
                    {/* STUDENTS SUB-TAB */}
                    {courseTab === 'students' && (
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
                                    className={reg.paymentStatus === 'Paid' ? 'bg-primary hover:bg-primary' : ''}
                                  >
                                    {reg.paymentStatus.replace('_', ' ')}
                                  </Badge>
                                </TableCell>
                                <TableCell>
                                  <Button size="sm" variant="outline" onClick={() => openReceipt(reg.paymentReceiptUrl, reg.id)}>
                                    {reg.paymentReceiptUrl ? 'View Receipt' : 'Manage Status'}
                                  </Button>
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

                    {/* MATERIALS SUB-TAB */}
                    {courseTab === 'materials' && (
                      <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-muted/30 p-4 rounded-lg">
                          <Input 
                            placeholder="Material Title" 
                            value={materialForm.title} 
                            onChange={e => setMaterialForm({...materialForm, title: e.target.value})} 
                          />
                          <Select value={materialForm.fileType} onValueChange={v => setMaterialForm({...materialForm, fileType: v})}>
                            <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="PDF">PDF</SelectItem>
                              <SelectItem value="Video">Video</SelectItem>
                              <SelectItem value="Link">Link</SelectItem>
                            </SelectContent>
                          </Select>
                          <div className="flex flex-col gap-2 relative">
                            <Input 
                              placeholder="URL / File Link" 
                              value={materialForm.fileUrl} 
                              onChange={e => setMaterialForm({...materialForm, fileUrl: e.target.value})} 
                            />
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground">OR</span>
                              <div className="relative flex-1">
                                <Input 
                                  type="file" 
                                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                                  onChange={handleMaterialFileUpload}
                                  disabled={uploadingMaterial}
                                />
                                <Button type="button" variant="outline" size="sm" className="w-full" disabled={uploadingMaterial}>
                                  {uploadingMaterial ? 'Uploading...' : 'Upload File'}
                                </Button>
                              </div>
                            </div>
                          </div>
                          <Button onClick={handleAddMaterial} disabled={!materialForm.title || !materialForm.fileUrl || uploadingMaterial}>
                            Add Material
                          </Button>
                        </div>

                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Type</TableHead>
                              <TableHead>Title</TableHead>
                              <TableHead>Link</TableHead>
                              <TableHead>Date</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {materials.map((m: any) => (
                              <TableRow key={m.id}>
                                <TableCell><Badge variant="outline">{m.fileType}</Badge></TableCell>
                                <TableCell className="font-medium">{m.title}</TableCell>
                                <TableCell><a href={m.fileUrl} target="_blank" className="text-[#0050D4] hover:underline truncate max-w-[200px] block">{m.fileUrl}</a></TableCell>
                                <TableCell>{new Date(m.createdAt).toLocaleDateString()}</TableCell>
                              </TableRow>
                            ))}
                            {materials.length === 0 && (
                              <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted">No materials uploaded.</TableCell></TableRow>
                            )}
                          </TableBody>
                        </Table>
                      </div>
                    )}

                    {/* CHAT SUB-TAB */}
                    {courseTab === 'chat' && (
                      <div className="flex flex-col h-[400px]">
                        <div className="flex-1 overflow-y-auto bg-muted/20 p-4 rounded-lg border mb-4 space-y-4">
                          {chats.map((msg: any) => (
                            <div key={msg.id} className={`flex flex-col ${msg.userId === 'dummy-user-id' ? 'items-end' : 'items-start'}`}>
                              <span className="text-xs text-muted-foreground mb-1">{msg.user?.name || 'Teacher'}</span>
                              <div className={`p-3 rounded-lg max-w-[80%] ${msg.userId === 'dummy-user-id' ? 'bg-primary text-primary-foreground rounded-tr-none' : 'bg-card border rounded-tl-none'}`}>
                                {msg.message}
                              </div>
                              <span className="text-[10px] text-muted-foreground mt-1">
                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          ))}
                          {chats.length === 0 && (
                            <div className="h-full flex items-center justify-center text-muted-foreground">
                              No messages in this course yet. Start the conversation!
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Input 
                            placeholder="Type a message to students..." 
                            value={chatMessageForm}
                            onChange={(e) => setChatMessageForm(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSendChatMessage()}
                          />
                          <Button onClick={handleSendChatMessage}>Send</Button>
                        </div>
                      </div>
                    )}

                    {/* SETTINGS SUB-TAB */}
                    {courseTab === 'settings' && (
                      <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Course Title</Label>
                            <Input value={courseForm.title} onChange={e => setCourseForm({...courseForm, title: e.target.value})} />
                          </div>
                          <div className="space-y-2">
                            <Label>Price (SAR)</Label>
                            <Input type="number" value={courseForm.price} onChange={e => setCourseForm({...courseForm, price: e.target.value})} />
                          </div>
                          <div className="space-y-2">
                            <Label>Max Seats</Label>
                            <Input type="number" value={courseForm.maxSeats} onChange={e => setCourseForm({...courseForm, maxSeats: e.target.value})} />
                          </div>
                          <div className="space-y-2">
                            <Label>Teacher Name</Label>
                            <Input 
                              placeholder="e.g. Dr. Ahmed" 
                              value={courseForm.teacherName} 
                              onChange={e => setCourseForm({...courseForm, teacherName: e.target.value})} 
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Start Date</Label>
                            <Input type="date" value={courseForm.startDate} onChange={e => setCourseForm({...courseForm, startDate: e.target.value})} />
                          </div>
                          <div className="space-y-2">
                            <Label>End Date</Label>
                            <Input type="date" value={courseForm.endDate} onChange={e => setCourseForm({...courseForm, endDate: e.target.value})} />
                          </div>
                          <div className="space-y-2 col-span-1 md:col-span-2">
                            <Label>Meeting Link (Zoom/Meet/Whatsapp)</Label>
                            <Input value={courseForm.meetingLink} onChange={e => setCourseForm({...courseForm, meetingLink: e.target.value})} />
                          </div>
                          <div className="space-y-2 col-span-1 md:col-span-2">
                            <Label>Description</Label>
                            <Textarea value={courseForm.description} onChange={e => setCourseForm({...courseForm, description: e.target.value})} />
                          </div>
                        </div>
                        <div className="flex justify-end pt-4">
                          <Button onClick={handleUpdateCourse}>Save All Changes</Button>
                        </div>
                      </div>
                    )}
                  </>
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
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground font-bold">
                          {inst.name.charAt(0)}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="font-bold">{inst.name}</TableCell>
                    <TableCell>{inst.registrationContact || '-'}</TableCell>
                    <TableCell className="max-w-[150px] truncate">{inst.address || '-'}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" onClick={() => openEditInstitute(inst)}>Edit</Button>
                    </TableCell>
                  </TableRow>
                ))}
                {institutes.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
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
            {currentReceipt ? (
              <img src={currentReceipt} alt="Receipt" className="max-h-[60vh] object-contain rounded-md border" />
            ) : (
              <div className="flex flex-col items-center justify-center p-8 bg-background rounded-lg w-full text-center">
                <span className="text-muted-foreground font-semibold">No receipt uploaded yet.</span>
                <span className="text-sm text-muted-foreground mt-2">You can still manually change the payment status below.</span>
              </div>
            )}
          </div>
          <div className="flex justify-between gap-4 mt-4">
            <Button variant="destructive" className="flex-1" onClick={rejectPayment}>Reject</Button>
            <Button className="flex-1 bg-primary hover:bg-primary/90" onClick={confirmPayment}>Confirm Payment</Button>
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
              <Label>Course Title <span className="text-[#B90035]">*</span></Label>
              <Input 
                placeholder="e.g. Full Stack Bootcamp" 
                value={courseForm.title}
                onChange={(e) => setCourseForm({...courseForm, title: e.target.value})}
              />
            </div>
            
            <div className="space-y-2">
              <Label>Institute <span className="text-[#B90035]">*</span></Label>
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
              <Label>Teacher Name</Label>
              <Input 
                placeholder="e.g. Dr. Ahmed" 
                value={courseForm.teacherName}
                onChange={(e) => setCourseForm({...courseForm, teacherName: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <Label>Price (SAR) <span className="text-[#B90035]">*</span></Label>
              <Input 
                type="number" 
                placeholder="0 for free" 
                value={courseForm.price}
                onChange={(e) => setCourseForm({...courseForm, price: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <Label>Max Seats <span className="text-[#B90035]">*</span></Label>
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
              <Label>Live Meeting Link (Zoom/Meet/WhatsApp)</Label>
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
              <Label>Institute Name <span className="text-[#B90035]">*</span></Label>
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
              <Label>Registration Contact (WhatsApp/Phone) <span className="text-[#B90035]">*</span></Label>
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

      {/* EDIT INSTITUTE MODAL */}
      <Dialog open={editInstituteOpen} onOpenChange={(open) => { setEditInstituteOpen(open); if (!open) { setEditingInstituteId(null); setInstituteForm({ name: '', logoUrl: '', description: '', address: '', location: '', registrationContact: '', complaintsContact: '', collectionContact: '' }); } }}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Institute</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
            <div className="space-y-2 col-span-1 md:col-span-2">
              <Label>Institute Name <span className="text-[#B90035]">*</span></Label>
              <Input 
                value={instituteForm.name}
                onChange={(e) => setInstituteForm({...instituteForm, name: e.target.value})}
              />
            </div>
            <div className="space-y-2 col-span-1 md:col-span-2">
              <Label>Logo URL</Label>
              <Input 
                value={instituteForm.logoUrl}
                onChange={(e) => setInstituteForm({...instituteForm, logoUrl: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label>Registration Contact <span className="text-[#B90035]">*</span></Label>
              <Input 
                value={instituteForm.registrationContact}
                onChange={(e) => setInstituteForm({...instituteForm, registrationContact: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label>Complaints Contact</Label>
              <Input 
                value={instituteForm.complaintsContact}
                onChange={(e) => setInstituteForm({...instituteForm, complaintsContact: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label>Collection Contact</Label>
              <Input 
                value={instituteForm.collectionContact}
                onChange={(e) => setInstituteForm({...instituteForm, collectionContact: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label>Location Coordinates</Label>
              <Input 
                value={instituteForm.location}
                onChange={(e) => setInstituteForm({...instituteForm, location: e.target.value})}
              />
            </div>
            <div className="space-y-2 col-span-1 md:col-span-2">
              <Label>Physical Address</Label>
              <Textarea 
                value={instituteForm.address}
                onChange={(e) => setInstituteForm({...instituteForm, address: e.target.value})}
              />
            </div>
            <div className="space-y-2 col-span-1 md:col-span-2">
              <Label>Description</Label>
              <Textarea 
                value={instituteForm.description}
                onChange={(e) => setInstituteForm({...instituteForm, description: e.target.value})}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditInstituteOpen(false)}>Cancel</Button>
            <Button onClick={handleUpdateInstitute} disabled={!instituteForm.name || !instituteForm.registrationContact}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
