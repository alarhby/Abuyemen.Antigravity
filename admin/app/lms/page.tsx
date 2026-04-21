"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function LmsAdminPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [currentReceipt, setCurrentReceipt] = useState('');
  const [currentRegId, setCurrentRegId] = useState('');

  // Dummy fetch (replace with real API call)
  useEffect(() => {
    // Simulated fetch
    setCourses([
      { id: '1', title: 'IELTS Prep', price: 500, bookedSeats: 15, maxSeats: 20 },
      { id: '2', title: 'React Native Masterclass', price: 1000, bookedSeats: 8, maxSeats: 30 },
    ]);
  }, []);

  const loadStudents = (courseId: string) => {
    setLoading(true);
    setSelectedCourse(courseId);
    // Simulated fetch
    setTimeout(() => {
      setStudents([
        { id: '101', userName: 'Ahmed Ali', beneficiaryName: '', phone: '0500000001', status: 'Pending', receiptUrl: null },
        { id: '102', userName: 'Mohammed', beneficiaryName: 'Sara (Sister)', phone: '0500000002', status: 'Under_Review', receiptUrl: 'https://via.placeholder.com/400x600?text=Receipt' },
        { id: '103', userName: 'Khaled', beneficiaryName: '', phone: '0500000003', status: 'Paid', receiptUrl: 'https://via.placeholder.com/400x600?text=Receipt' },
      ]);
      setLoading(false);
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

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Abu Yemen Academy (LMS)</h1>
        <Button>+ Create Course</Button>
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
            <div className="text-2xl font-bold">12</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Overall Occupancy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">76%</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="col-span-1 border rounded-lg p-4 bg-card">
          <h2 className="font-semibold mb-4">Your Courses</h2>
          <div className="space-y-2">
            {courses.map((c: any) => (
              <Button 
                key={c.id} 
                variant={selectedCourse === c.id ? "default" : "outline"} 
                className="w-full justify-start text-left"
                onClick={() => loadStudents(c.id)}
              >
                <div className="flex flex-col items-start w-full">
                  <span>{c.title}</span>
                  <span className="text-xs opacity-70">{c.bookedSeats}/{c.maxSeats} Seats</span>
                </div>
              </Button>
            ))}
          </div>
        </div>

        <div className="col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>Student Management</CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedCourse ? (
                <div className="text-center text-muted-foreground py-8">Select a course to view students</div>
              ) : loading ? (
                <div className="text-center py-8">Loading...</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student Name</TableHead>
                      <TableHead>Beneficiary</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Receipt</TableHead>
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
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={receiptModalOpen} onOpenChange={setReceiptModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Payment Receipt Preview</DialogTitle>
          </DialogHeader>
          <div className="flex justify-center p-4">
            <img src={currentReceipt} alt="Receipt" className="max-h-[60vh] object-contain rounded-md" />
          </div>
          <div className="flex justify-between gap-4 mt-4">
            <Button variant="destructive" className="flex-1" onClick={rejectPayment}>Reject</Button>
            <Button variant="default" className="flex-1 bg-green-600 hover:bg-green-700" onClick={confirmPayment}>Confirm Payment</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
