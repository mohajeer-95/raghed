-------------------------------------
Translated Report (Full Report Below)
-------------------------------------
Process:             rageed [74076]
Path:                /Users/USER/Library/Developer/CoreSimulator/Devices/74E74D8E-22A1-46FC-875C-327823326189/data/Containers/Bundle/Application/90083FDD-9098-43CD-96D6-47F4FF5687EB/rageed.app/rageed
Identifier:          org.reactjs.native.example.rageed
Version:             1.0 (1)
Code Type:           X86-64 (Native)
Role:                Foreground
Parent Process:      launchd_sim [2305]
Coalition:           com.apple.CoreSimulator.SimDevice.74E74D8E-22A1-46FC-875C-327823326189 [1142]
Responsible Process: SimulatorTrampoline [2098]
User ID:             501

Date/Time:           2026-01-13 12:39:51.0775 +0300
Launch Time:         2026-01-13 12:38:21.6113 +0300
Hardware Model:      MacBookPro16,1
OS Version:          macOS 26.2 (25C56)
Release Type:        User
Bridge OS Version:     10.2 (23P2048)

Crash Reporter Key:  A80518AB-FAC8-6BC7-11DE-6E09BA603BCF
Incident Identifier: 39EA5806-280C-4E44-A76A-60B63DADEA5D

Sleep/Wake UUID:       04C5A084-0634-4283-87F5-EF1FEA3F11AC

Time Awake Since Boot: 14000 seconds
Time Since Wake:       1568 seconds

System Integrity Protection: enabled

Triggered by Thread: 0, Dispatch Queue: com.apple.main-thread

Exception Type:    EXC_BAD_ACCESS (SIGSEGV)
Exception Subtype: UNKNOWN_0xD at 0x0000000000000000
Exception Codes:   0x000000000000000d, 0x0000000000000000

Termination Reason:  Namespace SIGNAL, Code 11, Segmentation fault: 11
Terminating Process: exc handler [74076]


VM Region Info: 0 is not in any region.  Bytes before following region: 4397912064
      REGION TYPE                    START - END         [ VSIZE] PRT/MAX SHRMOD  REGION DETAIL
      UNUSED SPACE AT START
--->  
      __TEXT                      10622d000-106232000    [   20K] r-x/r-x SM=COW  /Users/USER/Library/Developer/CoreSimulator/Devices/74E74D8E-22A1-46FC-875C-327823326189/data/Containers/Bundle/Application/90083FDD-9098-43CD-96D6-47F4FF5687EB/rageed.app/rageed

Thread 0 Crashed::  Dispatch queue: com.apple.main-thread
0   libunwind.dylib               	    0x7ffa16939fbf _Unwind_RaiseException + 399
1   libc++abi.dylib               	    0x7ff801bf4764 __cxa_throw + 61
2   libobjc.A.dylib               	    0x7ff8019be871 objc_exception_throw + 321
3   Foundation                    	    0x7ff80280d12e -[NSAssertionHandler handleFailureInFunction:file:lineNumber:description:] + 371
4   rageed.debug.dylib            	       0x10cc9810c -[RCTComponentViewRegistry _enqueueComponentViewWithComponentHandle:componentViewDescriptor:] + 700 (RCTComponentViewRegistry.mm:115)
5   rageed.debug.dylib            	       0x10cc975f8 -[RCTComponentViewRegistry enqueueComponentViewWithComponentHandle:tag:componentViewDescriptor:] + 872 (RCTComponentViewRegistry.mm:69)
6   rageed.debug.dylib            	       0x10ccd8634 RCTPerformMountInstructions(std::__1::vector<facebook::react::ShadowViewMutation, std::__1::allocator<facebook::react::ShadowViewMutation>> const&, RCTComponentViewRegistry*, RCTMountingTransactionObserverCoordinator&, int) + 564 (RCTMountingManager.mm:67)
7   rageed.debug.dylib            	       0x10ccd83eb -[RCTMountingManager performTransaction:]::$_1::operator()(facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&) const + 75 (RCTMountingManager.mm:264)
8   rageed.debug.dylib            	       0x10ccd8395 decltype(std::declval<-[RCTMountingManager performTransaction:]::$_1&>()(std::declval<facebook::react::MountingTransaction const&>(), std::declval<facebook::react::SurfaceTelemetry const&>())) std::__1::__invoke[abi:de200100]<-[RCTMountingManager performTransaction:]::$_1&, facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&>(-[RCTMountingManager performTransaction:]::$_1&, facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&) + 37 (invoke.h:179)
9   rageed.debug.dylib            	       0x10ccd8365 void std::__1::__invoke_void_return_wrapper<void, true>::__call[abi:de200100]<-[RCTMountingManager performTransaction:]::$_1&, facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&>(-[RCTMountingManager performTransaction:]::$_1&, facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&) + 37 (invoke.h:251)
10  rageed.debug.dylib            	       0x10ccd8335 void std::__1::__invoke_r[abi:de200100]<void, -[RCTMountingManager performTransaction:]::$_1&, facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&>(-[RCTMountingManager performTransaction:]::$_1&, facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&) + 37 (invoke.h:273)
11  rageed.debug.dylib            	       0x10ccd8305 std::__1::__function::__alloc_func<-[RCTMountingManager performTransaction:]::$_1, std::__1::allocator<-[RCTMountingManager performTransaction:]::$_1>, void (facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&)>::operator()[abi:de200100](facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&) + 37 (function.h:167)
12  rageed.debug.dylib            	       0x10ccd7bd9 std::__1::__function::__func<-[RCTMountingManager performTransaction:]::$_1, std::__1::allocator<-[RCTMountingManager performTransaction:]::$_1>, void (facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&)>::operator()(facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&) + 41 (function.h:319)
13  rageed.debug.dylib            	       0x10cab399e std::__1::__function::__value_func<void (facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&)>::operator()[abi:de200100](facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&) const + 62 (function.h:436)
14  rageed.debug.dylib            	       0x10cab2cd5 std::__1::function<void (facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&)>::operator()(facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&) const + 37 (function.h:995)
15  rageed.debug.dylib            	       0x10cab2ab7 facebook::react::TelemetryController::pullTransaction(std::__1::function<void (facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&)> const&, std::__1::function<void (facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&)> const&, std::__1::function<void (facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&)> const&) const + 359 (TelemetryController.cpp:39)
16  rageed.debug.dylib            	       0x10ccd3d0f -[RCTMountingManager performTransaction:] + 703 (RCTMountingManager.mm:258)
17  rageed.debug.dylib            	       0x10ccd39c7 -[RCTMountingManager initiateTransaction:] + 455 (RCTMountingManager.mm:246)
18  rageed.debug.dylib            	       0x10ccd332c __42-[RCTMountingManager scheduleTransaction:]_block_invoke + 332 (RCTMountingManager.mm:199)
19  rageed.debug.dylib            	       0x10c89516a __RCTExecuteOnMainQueue_block_invoke + 26
20  libdispatch.dylib             	    0x7ff801aac644 _dispatch_call_block_and_release + 12
21  libdispatch.dylib             	    0x7ff801ac65b6 _dispatch_client_callout + 6
22  libdispatch.dylib             	    0x7ff801ae177d _dispatch_main_queue_drain.cold.7 + 28
23  libdispatch.dylib             	    0x7ff801abbb7a _dispatch_main_queue_drain + 1480
24  libdispatch.dylib             	    0x7ff801abb5a4 _dispatch_main_queue_callback_4CF + 31
25  CoreFoundation                	    0x7ff801d66d5c __CFRUNLOOP_IS_SERVICING_THE_MAIN_DISPATCH_QUEUE__ + 9
26  CoreFoundation                	    0x7ff801d617c8 __CFRunLoopRun + 2511
27  CoreFoundation                	    0x7ff801d609f1 CFRunLoopRunSpecific + 536
28  GraphicsServices              	    0x7ff814156c09 GSEventRunModal + 137
29  UIKitCore                     	    0x7ff807ec0580 -[UIApplication _run] + 875
30  UIKitCore                     	    0x7ff807ec5707 UIApplicationMain + 123
31  UIKitCore                     	    0x7ff806e1dac7 0x7ff806baa000 + 2570951
32  rageed.debug.dylib            	       0x10c03e76b static UIApplicationDelegate.main() + 123
33  rageed.debug.dylib            	       0x10c03e6e7 static AppDelegate.$main() + 39
34  rageed.debug.dylib            	       0x10c03eee8 __debug_main_executable_dylib_entry_point + 24
35  ???                           	       0x1063793da ???
36  dyld                          	       0x10bf22781 start + 3457

Thread 1:: com.apple.uikit.eventfetch-thread
0   libsystem_kernel.dylib        	       0x1062b8b4e mach_msg2_trap + 10
1   libsystem_kernel.dylib        	       0x1062c6f4c mach_msg2_internal + 83
2   libsystem_kernel.dylib        	       0x1062bfba3 mach_msg_overwrite + 574
3   libsystem_kernel.dylib        	       0x1062b8e47 mach_msg + 19
4   CoreFoundation                	    0x7ff801d66ad4 __CFRunLoopServiceMachPort + 145
5   CoreFoundation                	    0x7ff801d6138f __CFRunLoopRun + 1430
6   CoreFoundation                	    0x7ff801d609f1 CFRunLoopRunSpecific + 536
7   Foundation                    	    0x7ff8028d7def -[NSRunLoop(NSRunLoop) runMode:beforeDate:] + 213
8   Foundation                    	    0x7ff8028d8062 -[NSRunLoop(NSRunLoop) runUntilDate:] + 72
9   UIKitCore                     	    0x7ff807fa75f5 -[UIEventFetcher threadMain] + 518
10  Foundation                    	    0x7ff802902c69 __NSThread__start__ + 1014
11  libsystem_pthread.dylib       	       0x106242e4d _pthread_start + 115
12  libsystem_pthread.dylib       	       0x10623e857 thread_start + 15

Thread 2:: com.facebook.react.runtime.JavaScript
0   libsystem_kernel.dylib        	       0x1062b8b4e mach_msg2_trap + 10
1   libsystem_kernel.dylib        	       0x1062c6f4c mach_msg2_internal + 83
2   libsystem_kernel.dylib        	       0x1062bfba3 mach_msg_overwrite + 574
3   libsystem_kernel.dylib        	       0x1062b8e47 mach_msg + 19
4   CoreFoundation                	    0x7ff801d66ad4 __CFRunLoopServiceMachPort + 145
5   CoreFoundation                	    0x7ff801d6138f __CFRunLoopRun + 1430
6   CoreFoundation                	    0x7ff801d609f1 CFRunLoopRunSpecific + 536
7   rageed.debug.dylib            	       0x10ce21583 +[RCTJSThreadManager runRunLoop] + 387 (RCTJSThreadManager.mm:102)
8   Foundation                    	    0x7ff802902c69 __NSThread__start__ + 1014
9   libsystem_pthread.dylib       	       0x106242e4d _pthread_start + 115
10  libsystem_pthread.dylib       	       0x10623e857 thread_start + 15

Thread 3:: hades
0   libsystem_kernel.dylib        	       0x1062bb6fa __psynch_cvwait + 10
1   libsystem_pthread.dylib       	       0x1062432f6 _pthread_cond_wait + 988
2   libc++.1.dylib                	    0x7ff801c4b7ac std::__1::condition_variable::wait(std::__1::unique_lock<std::__1::mutex>&) + 18
3   hermesvm                      	       0x106cd24d8 hermes::vm::HadesGC::Executor::worker() + 136
4   hermesvm                      	       0x106cd241a void* std::__1::__thread_proxy[abi:nn180100]<std::__1::tuple<std::__1::unique_ptr<std::__1::__thread_struct, std::__1::default_delete<std::__1::__thread_struct>>, hermes::vm::HadesGC::Executor::Executor()::'lambda'()>>(void*) + 42
5   libsystem_pthread.dylib       	       0x106242e4d _pthread_start + 115
6   libsystem_pthread.dylib       	       0x10623e857 thread_start + 15

Thread 4:: com.apple.CFStream.LegacyThread
0   libsystem_kernel.dylib        	       0x1062b8b4e mach_msg2_trap + 10
1   libsystem_kernel.dylib        	       0x1062c6f4c mach_msg2_internal + 83
2   libsystem_kernel.dylib        	       0x1062bfba3 mach_msg_overwrite + 574
3   libsystem_kernel.dylib        	       0x1062b8e47 mach_msg + 19
4   CoreFoundation                	    0x7ff801d66ad4 __CFRunLoopServiceMachPort + 145
5   CoreFoundation                	    0x7ff801d6138f __CFRunLoopRun + 1430
6   CoreFoundation                	    0x7ff801d609f1 CFRunLoopRunSpecific + 536
7   CoreFoundation                	    0x7ff801d84d94 _legacyStreamRunLoop_workThread + 251
8   libsystem_pthread.dylib       	       0x106242e4d _pthread_start + 115
9   libsystem_pthread.dylib       	       0x10623e857 thread_start + 15

Thread 5:: com.facebook.SocketRocket.NetworkThread
0   libsystem_kernel.dylib        	       0x1062b8b4e mach_msg2_trap + 10
1   libsystem_kernel.dylib        	       0x1062c6f4c mach_msg2_internal + 83
2   libsystem_kernel.dylib        	       0x1062bfba3 mach_msg_overwrite + 574
3   libsystem_kernel.dylib        	       0x1062b8e47 mach_msg + 19
4   CoreFoundation                	    0x7ff801d66ad4 __CFRunLoopServiceMachPort + 145
5   CoreFoundation                	    0x7ff801d6138f __CFRunLoopRun + 1430
6   CoreFoundation                	    0x7ff801d609f1 CFRunLoopRunSpecific + 536
7   Foundation                    	    0x7ff8028d7def -[NSRunLoop(NSRunLoop) runMode:beforeDate:] + 213
8   rageed.debug.dylib            	       0x10d0f4d0b -[SRRunLoopThread main] + 267 (SRRunLoopThread.m:71)
9   Foundation                    	    0x7ff802902c69 __NSThread__start__ + 1014
10  libsystem_pthread.dylib       	       0x106242e4d _pthread_start + 115
11  libsystem_pthread.dylib       	       0x10623e857 thread_start + 15

Thread 6:: com.apple.NSURLConnectionLoader
0   libsystem_kernel.dylib        	       0x1062b8b4e mach_msg2_trap + 10
1   libsystem_kernel.dylib        	       0x1062c6f4c mach_msg2_internal + 83
2   libsystem_kernel.dylib        	       0x1062bfba3 mach_msg_overwrite + 574
3   libsystem_kernel.dylib        	       0x1062b8e47 mach_msg + 19
4   CoreFoundation                	    0x7ff801d66ad4 __CFRunLoopServiceMachPort + 145
5   CoreFoundation                	    0x7ff801d6138f __CFRunLoopRun + 1430
6   CoreFoundation                	    0x7ff801d609f1 CFRunLoopRunSpecific + 536
7   CFNetwork                     	    0x7ff8068b4e38 +[__CFN_CoreSchedulingSetRunnable _run:] + 447
8   Foundation                    	    0x7ff802902c69 __NSThread__start__ + 1014
9   libsystem_pthread.dylib       	       0x106242e4d _pthread_start + 115
10  libsystem_pthread.dylib       	       0x10623e857 thread_start + 15

Thread 7:: com.apple.CFSocket.private
0   libsystem_kernel.dylib        	       0x1062c19ce __select + 10
1   CoreFoundation                	    0x7ff801d75148 __CFSocketManager + 670
2   libsystem_pthread.dylib       	       0x106242e4d _pthread_start + 115
3   libsystem_pthread.dylib       	       0x10623e857 thread_start + 15

Thread 8:: hades
0   libsystem_kernel.dylib        	       0x1062bb6fa __psynch_cvwait + 10
1   libsystem_pthread.dylib       	       0x1062432f6 _pthread_cond_wait + 988
2   libc++.1.dylib                	    0x7ff801c4b7ac std::__1::condition_variable::wait(std::__1::unique_lock<std::__1::mutex>&) + 18
3   hermesvm                      	       0x106cd24d8 hermes::vm::HadesGC::Executor::worker() + 136
4   hermesvm                      	       0x106cd241a void* std::__1::__thread_proxy[abi:nn180100]<std::__1::tuple<std::__1::unique_ptr<std::__1::__thread_struct, std::__1::default_delete<std::__1::__thread_struct>>, hermes::vm::HadesGC::Executor::Executor()::'lambda'()>>(void*) + 42
5   libsystem_pthread.dylib       	       0x106242e4d _pthread_start + 115
6   libsystem_pthread.dylib       	       0x10623e857 thread_start + 15

Thread 9:

Thread 10:

Thread 11:

Thread 12:

Thread 13:

Thread 14:

Thread 15:


Thread 0 crashed with X86 Thread State (64-bit):
  rax: 0x0020019008070c10  rbx: 0x0000600003360ce0  rcx: 0x0000600003360ce0  rdx: 0x434c4e47432b2b00
  rdi: 0x0000000000000001  rsi: 0x0000000000000001  rbp: 0x00007ff7b9cce1c0  rsp: 0x00007ff7b9ccd5b0
   r8: 0x00007ff7b9ccdaf0   r9: 0x00000000ffffff80  r10: 0x00007ff801aed170  r11: 0x0000000000ffffff
  r12: 0x00007ff7b9cce150  r13: 0x00007ff8401b9f58  r14: 0x00007ff7b9ccdaf0  r15: 0x0000000000000003
  rip: 0x00007ffa16939fbf  rfl: 0x0000000000010202  cr2: 0x0000000000000000
  
Logical CPU:     2
Error Code:      0x00000000 
Trap Number:     13


Binary Images:
       0x10bf1c000 -        0x10bfb9fff dyld (*) <759d71bc-86dc-3d9c-a062-86fc312218ea> /usr/lib/dyld
       0x10622d000 -        0x106231fff org.reactjs.native.example.rageed (1.0) <dcb4f930-550d-350e-8881-0b2d2ec31677> /Users/USER/Library/Developer/CoreSimulator/Devices/74E74D8E-22A1-46FC-875C-327823326189/data/Containers/Bundle/Application/90083FDD-9098-43CD-96D6-47F4FF5687EB/rageed.app/rageed
       0x10c03b000 -        0x10d47dfff rageed.debug.dylib (*) <dfe6049f-ace5-3fa0-bda8-8cbf93244a0f> /Users/USER/Library/Developer/CoreSimulator/Devices/74E74D8E-22A1-46FC-875C-327823326189/data/Containers/Bundle/Application/90083FDD-9098-43CD-96D6-47F4FF5687EB/rageed.app/rageed.debug.dylib
       0x106afd000 -        0x106ec0fff dev.hermesengine.iphonesimulator (0.12.0) <ee44bf2b-adc4-3baa-aafa-0aecf8d50822> /Users/USER/Library/Developer/CoreSimulator/Devices/74E74D8E-22A1-46FC-875C-327823326189/data/Containers/Bundle/Application/90083FDD-9098-43CD-96D6-47F4FF5687EB/rageed.app/Frameworks/hermesvm.framework/hermesvm
       0x10629f000 -        0x1062a8fff libsystem_platform.dylib (*) <c56e7748-cfcf-3593-8dd3-5b9b10ce582f> /usr/lib/system/libsystem_platform.dylib
       0x1062b8000 -        0x1062f5fff libsystem_kernel.dylib (*) <ef8302be-014f-3db4-9ed0-9e997e835ee3> /usr/lib/system/libsystem_kernel.dylib
       0x10623d000 -        0x106249fff libsystem_pthread.dylib (*) <920c9bb7-cc5c-3c2c-bb42-bacb3608a18a> /usr/lib/system/libsystem_pthread.dylib
       0x1065d1000 -        0x1065ddfff libobjc-trampolines.dylib (*) <096601b4-8741-357b-9c57-9b9ab3543c3d> /Volumes/VOLUME/*/libobjc-trampolines.dylib
    0x7ffa16933000 -     0x7ffa1693b88b libunwind.dylib (*) <07bf4d70-647e-337e-a6fb-2ab45df21f8f> /Volumes/VOLUME/*/libunwind.dylib
    0x7ff801be2000 -     0x7ff801bf8ffb libc++abi.dylib (*) <f8debb06-1a92-3e80-bcb6-f8167d8ca256> /Volumes/VOLUME/*/libc++abi.dylib
    0x7ff801995000 -     0x7ff8019cf8b8 libobjc.A.dylib (*) <cbb2ef6f-c256-3e3c-b6a3-2b27a0d66038> /Volumes/VOLUME/*/libobjc.A.dylib
    0x7ff8020dd000 -     0x7ff802d7f647 com.apple.Foundation (6.9) <785f30bb-11a6-3dd2-a1f1-0b9ba111f637> /Volumes/VOLUME/*/Foundation.framework/Foundation
    0x7ff801aab000 -     0x7ff801aeecb1 libdispatch.dylib (*) <7430ce42-f66f-3ffa-ae28-0ce1fe6ef7e6> /Volumes/VOLUME/*/libdispatch.dylib
    0x7ff801cd4000 -     0x7ff802062ffc com.apple.CoreFoundation (6.9) <5d9af873-9fcf-3d9d-bf79-3d5d55d9279f> /Volumes/VOLUME/*/CoreFoundation.framework/CoreFoundation
    0x7ff814154000 -     0x7ff81415bb8a com.apple.GraphicsServices (1.0) <d9824474-e44c-35fa-939c-334f7df2634a> /Volumes/VOLUME/*/GraphicsServices.framework/GraphicsServices
    0x7ff806baa000 -     0x7ff808e24a0d com.apple.UIKitCore (1.0) <68b71d96-64d5-30d1-b833-e702ebc8f60b> /Volumes/VOLUME/*/UIKitCore.framework/UIKitCore
               0x0 - 0xffffffffffffffff ??? (*) <00000000-0000-0000-0000-000000000000> ???
    0x7ff801c30000 -     0x7ff801caeff7 libc++.1.dylib (*) <83981761-2066-3355-8755-1d1de17cb5e9> /Volumes/VOLUME/*/libc++.1.dylib
    0x7ff80668e000 -     0x7ff806a263c2 com.apple.CFNetwork (1.0) <88f207b8-1f9b-3f8e-9f93-6c3e5c26a06f> /Volumes/VOLUME/*/CFNetwork.framework/CFNetwork

External Modification Summary:
  Calls made by other processes targeting this process:
    task_for_pid: 0
    thread_create: 0
    thread_set_state: 0
  Calls made by this process:
    task_for_pid: 0
    thread_create: 0
    thread_set_state: 0
  Calls made by all processes on this machine:
    task_for_pid: 0
    thread_create: 0
    thread_set_state: 0

VM Region Summary:
ReadOnly portion of Libraries: Total=1.2G resident=0K(0%) swapped_out_or_unallocated=1.2G(100%)
Writable regions: Total=788.2M written=0K(0%) resident=0K(0%) swapped_out=0K(0%) unallocated=788.2M(100%)

                                VIRTUAL   REGION 
REGION TYPE                        SIZE    COUNT (non-coalesced) 
===========                     =======  ======= 
Accelerate framework               128K        1 
Activity Tracing                   256K        1 
CG raster data                    48.8M      141 
ColorSync                           80K        5 
CoreAnimation                     5088K      102 
Foundation                          16K        1 
Kernel Alloc Once                    8K        1 
MALLOC                           733.2M      142 
MALLOC guard page                   48K       12 
SQLite page cache                  512K        4 
STACK GUARD                       56.1M       16 
Stack                             16.1M       16 
VM_ALLOCATE                       34.1M       28 
VM_ALLOCATE (reserved)               4K        1         reserved VM address space (unallocated)
__DATA                            33.1M      776 
__DATA_CONST                      91.7M      798 
__DATA_DIRTY                        47K       15 
__FONT_DATA                        2352        1 
__LINKEDIT                       257.1M       11 
__OBJC_RO                         61.2M        1 
__OBJC_RW                         2723K        1 
__TEXT                             1.0G      811 
__TPRO_CONST                         4K        1 
dyld private memory               28.3G       32 
libnetwork                         128K        8 
mapped file                      371.7M      131 
shared memory                       24K        3 
===========                     =======  ======= 
TOTAL                             30.9G     3060 
TOTAL, minus reserved VM space    30.9G     3060 


-----------
Full Report
-----------

{"app_name":"rageed","timestamp":"2026-01-13 12:41:13.00 +0300","app_version":"1.0","slice_uuid":"dcb4f930-550d-350e-8881-0b2d2ec31677","build_version":"1","platform":7,"bundleID":"org.reactjs.native.example.rageed","share_with_app_devs":1,"is_first_party":0,"bug_type":"309","os_version":"macOS 26.2 (25C56)","roots_installed":0,"name":"rageed","incident_id":"39EA5806-280C-4E44-A76A-60B63DADEA5D"}
{
  "uptime" : 14000,
  "procRole" : "Foreground",
  "version" : 2,
  "userID" : 501,
  "deployVersion" : 210,
  "modelCode" : "MacBookPro16,1",
  "coalitionID" : 1142,
  "osVersion" : {
    "train" : "macOS 26.2",
    "build" : "25C56",
    "releaseType" : "User"
  },
  "captureTime" : "2026-01-13 12:39:51.0775 +0300",
  "codeSigningMonitor" : 0,
  "incident" : "39EA5806-280C-4E44-A76A-60B63DADEA5D",
  "pid" : 74076,
  "cpuType" : "X86-64",
  "procLaunch" : "2026-01-13 12:38:21.6113 +0300",
  "procStartAbsTime" : 14640261206224,
  "procExitAbsTime" : 14729712218855,
  "procName" : "rageed",
  "procPath" : "\/Users\/USER\/Library\/Developer\/CoreSimulator\/Devices\/74E74D8E-22A1-46FC-875C-327823326189\/data\/Containers\/Bundle\/Application\/90083FDD-9098-43CD-96D6-47F4FF5687EB\/rageed.app\/rageed",
  "bundleInfo" : {"CFBundleShortVersionString":"1.0","CFBundleVersion":"1","CFBundleIdentifier":"org.reactjs.native.example.rageed"},
  "storeInfo" : {"deviceIdentifierForVendor":"A2759BD7-478D-56F9-8998-3A8523AC1E38","thirdParty":true},
  "parentProc" : "launchd_sim",
  "parentPid" : 2305,
  "coalitionName" : "com.apple.CoreSimulator.SimDevice.74E74D8E-22A1-46FC-875C-327823326189",
  "crashReporterKey" : "A80518AB-FAC8-6BC7-11DE-6E09BA603BCF",
  "appleIntelligenceStatus" : {"state":"unavailable","reasons":["deviceNotCapable"]},
  "developerMode" : 1,
  "responsiblePid" : 2098,
  "responsibleProc" : "SimulatorTrampoline",
  "codeSigningID" : "org.reactjs.native.example.rageed",
  "codeSigningTeamID" : "",
  "codeSigningFlags" : 570425857,
  "codeSigningValidationCategory" : 10,
  "codeSigningTrustLevel" : 4294967295,
  "codeSigningAuxiliaryInfo" : 0,
  "bootSessionUUID" : "D835C516-EE8F-480A-A68B-FA3BBEF299A3",
  "wakeTime" : 1568,
  "bridgeVersion" : {"build":"23P2048","train":"10.2"},
  "sleepWakeUUID" : "04C5A084-0634-4283-87F5-EF1FEA3F11AC",
  "sip" : "enabled",
  "vmRegionInfo" : "0 is not in any region.  Bytes before following region: 4397912064\n      REGION TYPE                    START - END         [ VSIZE] PRT\/MAX SHRMOD  REGION DETAIL\n      UNUSED SPACE AT START\n--->  \n      __TEXT                      10622d000-106232000    [   20K] r-x\/r-x SM=COW  \/Users\/USER\/Library\/Developer\/CoreSimulator\/Devices\/74E74D8E-22A1-46FC-875C-327823326189\/data\/Containers\/Bundle\/Application\/90083FDD-9098-43CD-96D6-47F4FF5687EB\/rageed.app\/rageed",
  "exception" : {"codes":"0x000000000000000d, 0x0000000000000000","rawCodes":[13,0],"type":"EXC_BAD_ACCESS","signal":"SIGSEGV","subtype":"UNKNOWN_0xD at 0x0000000000000000"},
  "termination" : {"flags":0,"code":11,"namespace":"SIGNAL","indicator":"Segmentation fault: 11","byProc":"exc handler","byPid":74076},
  "vmregioninfo" : "0 is not in any region.  Bytes before following region: 4397912064\n      REGION TYPE                    START - END         [ VSIZE] PRT\/MAX SHRMOD  REGION DETAIL\n      UNUSED SPACE AT START\n--->  \n      __TEXT                      10622d000-106232000    [   20K] r-x\/r-x SM=COW  \/Users\/USER\/Library\/Developer\/CoreSimulator\/Devices\/74E74D8E-22A1-46FC-875C-327823326189\/data\/Containers\/Bundle\/Application\/90083FDD-9098-43CD-96D6-47F4FF5687EB\/rageed.app\/rageed",
  "extMods" : {"caller":{"thread_create":0,"thread_set_state":0,"task_for_pid":0},"system":{"thread_create":0,"thread_set_state":0,"task_for_pid":0},"targeted":{"thread_create":0,"thread_set_state":0,"task_for_pid":0},"warnings":0},
  "faultingThread" : 0,
  "threads" : [{"triggered":true,"id":383504,"instructionState":{"instructionStream":{"bytes":[204,180,255,255,76,141,101,144,65,191,3,0,0,0,102,144,72,139,133,48,249,255,255,76,137,247,49,246,255,80,64,133,192,15,132,150,0,0,0,15,136,183,0,0,0,15,87,192,15,41,69,192,15,41,69,176,15,41,69,160,15,41,69,144,72,199,69,208,0,0,0,0,72,139,133,48,249,255,255,76,137,247,76,137,230,255,80,72,72,131,125,152,0,15,132,129,0,0,0,72,139,69,168,72,133,192,116,164,72,139,19,191,1,0,0,0,190,1,0,0,0,72,137,217,77,137,240,255,208,131,248,8,116,138,131,248,6,117,89,72,139,133,48,249,255,255,72,141,189,48,249,255,255,190,254,255,255,255,255,80,16,132,192,116,32,72,139,133,48,249,255,255,72,141,189,48,249,255,255,190,254,255,255,255,255,80,24,235,10,65,191,5],"offset":127}},"threadState":{"r13":{"value":140704204169048},"rax":{"value":9008917376338960},"rflags":{"value":66050},"cpu":{"value":2},"r14":{"value":140701950860016},"rsi":{"value":1},"r8":{"value":140701950860016},"cr2":{"value":0},"rdx":{"value":4849336966747728640},"r10":{"value":140703156851056},"r9":{"value":4294967168},"r15":{"value":3},"rbx":{"value":105553170140384},"trap":{"value":13},"err":{"value":0},"r11":{"value":16777215},"rip":{"value":140712097324991,"matchesCrashFrame":1},"rbp":{"value":140701950861760},"rsp":{"value":140701950858672},"r12":{"value":140701950861648},"rcx":{"value":105553170140384},"flavor":"x86_THREAD_STATE","rdi":{"value":1}},"queue":"com.apple.main-thread","frames":[{"imageOffset":28607,"symbol":"_Unwind_RaiseException","symbolLocation":399,"imageIndex":8},{"imageOffset":75620,"symbol":"__cxa_throw","symbolLocation":61,"imageIndex":9},{"imageOffset":170097,"symbol":"objc_exception_throw","symbolLocation":321,"imageIndex":10},{"imageOffset":7536942,"symbol":"-[NSAssertionHandler handleFailureInFunction:file:lineNumber:description:]","symbolLocation":371,"imageIndex":11},{"imageOffset":12964108,"sourceLine":115,"sourceFile":"RCTComponentViewRegistry.mm","symbol":"-[RCTComponentViewRegistry _enqueueComponentViewWithComponentHandle:componentViewDescriptor:]","imageIndex":2,"symbolLocation":700},{"imageOffset":12961272,"sourceLine":69,"sourceFile":"RCTComponentViewRegistry.mm","symbol":"-[RCTComponentViewRegistry enqueueComponentViewWithComponentHandle:tag:componentViewDescriptor:]","imageIndex":2,"symbolLocation":872},{"imageOffset":13227572,"sourceLine":67,"sourceFile":"RCTMountingManager.mm","symbol":"RCTPerformMountInstructions(std::__1::vector<facebook::react::ShadowViewMutation, std::__1::allocator<facebook::react::ShadowViewMutation>> const&, RCTComponentViewRegistry*, RCTMountingTransactionObserverCoordinator&, int)","imageIndex":2,"symbolLocation":564},{"imageOffset":13226987,"sourceLine":264,"sourceFile":"RCTMountingManager.mm","symbol":"-[RCTMountingManager performTransaction:]::$_1::operator()(facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&) const","imageIndex":2,"symbolLocation":75},{"imageOffset":13226901,"sourceLine":179,"sourceFile":"invoke.h","symbol":"decltype(std::declval<-[RCTMountingManager performTransaction:]::$_1&>()(std::declval<facebook::react::MountingTransaction const&>(), std::declval<facebook::react::SurfaceTelemetry const&>())) std::__1::__invoke[abi:de200100]<-[RCTMountingManager performTransaction:]::$_1&, facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&>(-[RCTMountingManager performTransaction:]::$_1&, facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&)","imageIndex":2,"symbolLocation":37},{"imageOffset":13226853,"sourceLine":251,"sourceFile":"invoke.h","symbol":"void std::__1::__invoke_void_return_wrapper<void, true>::__call[abi:de200100]<-[RCTMountingManager performTransaction:]::$_1&, facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&>(-[RCTMountingManager performTransaction:]::$_1&, facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&)","imageIndex":2,"symbolLocation":37},{"imageOffset":13226805,"sourceLine":273,"sourceFile":"invoke.h","symbol":"void std::__1::__invoke_r[abi:de200100]<void, -[RCTMountingManager performTransaction:]::$_1&, facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&>(-[RCTMountingManager performTransaction:]::$_1&, facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&)","imageIndex":2,"symbolLocation":37},{"imageOffset":13226757,"sourceLine":167,"sourceFile":"function.h","symbol":"std::__1::__function::__alloc_func<-[RCTMountingManager performTransaction:]::$_1, std::__1::allocator<-[RCTMountingManager performTransaction:]::$_1>, void (facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&)>::operator()[abi:de200100](facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&)","imageIndex":2,"symbolLocation":37},{"imageOffset":13224921,"sourceLine":319,"sourceFile":"function.h","symbol":"std::__1::__function::__func<-[RCTMountingManager performTransaction:]::$_1, std::__1::allocator<-[RCTMountingManager performTransaction:]::$_1>, void (facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&)>::operator()(facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&)","imageIndex":2,"symbolLocation":41},{"imageOffset":10979742,"sourceLine":436,"sourceFile":"function.h","symbol":"std::__1::__function::__value_func<void (facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&)>::operator()[abi:de200100](facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&) const","imageIndex":2,"symbolLocation":62},{"imageOffset":10976469,"sourceLine":995,"sourceFile":"function.h","symbol":"std::__1::function<void (facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&)>::operator()(facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&) const","imageIndex":2,"symbolLocation":37},{"imageOffset":10975927,"sourceLine":39,"sourceFile":"TelemetryController.cpp","symbol":"facebook::react::TelemetryController::pullTransaction(std::__1::function<void (facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&)> const&, std::__1::function<void (facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&)> const&, std::__1::function<void (facebook::react::MountingTransaction const&, facebook::react::SurfaceTelemetry const&)> const&) const","imageIndex":2,"symbolLocation":359},{"imageOffset":13208847,"sourceLine":258,"sourceFile":"RCTMountingManager.mm","symbol":"-[RCTMountingManager performTransaction:]","imageIndex":2,"symbolLocation":703},{"imageOffset":13208007,"sourceLine":246,"sourceFile":"RCTMountingManager.mm","symbol":"-[RCTMountingManager initiateTransaction:]","imageIndex":2,"symbolLocation":455},{"imageOffset":13206316,"sourceLine":199,"sourceFile":"RCTMountingManager.mm","symbol":"__42-[RCTMountingManager scheduleTransaction:]_block_invoke","imageIndex":2,"symbolLocation":332},{"imageOffset":8757610,"symbol":"__RCTExecuteOnMainQueue_block_invoke","symbolLocation":26,"imageIndex":2},{"imageOffset":5700,"symbol":"_dispatch_call_block_and_release","symbolLocation":12,"imageIndex":12},{"imageOffset":112054,"symbol":"_dispatch_client_callout","symbolLocation":6,"imageIndex":12},{"imageOffset":223101,"symbol":"_dispatch_main_queue_drain.cold.7","symbolLocation":28,"imageIndex":12},{"imageOffset":68474,"symbol":"_dispatch_main_queue_drain","symbolLocation":1480,"imageIndex":12},{"imageOffset":66980,"symbol":"_dispatch_main_queue_callback_4CF","symbolLocation":31,"imageIndex":12},{"imageOffset":601436,"symbol":"__CFRUNLOOP_IS_SERVICING_THE_MAIN_DISPATCH_QUEUE__","symbolLocation":9,"imageIndex":13},{"imageOffset":579528,"symbol":"__CFRunLoopRun","symbolLocation":2511,"imageIndex":13},{"imageOffset":575985,"symbol":"CFRunLoopRunSpecific","symbolLocation":536,"imageIndex":13},{"imageOffset":11273,"symbol":"GSEventRunModal","symbolLocation":137,"imageIndex":14},{"imageOffset":20014464,"symbol":"-[UIApplication _run]","symbolLocation":875,"imageIndex":15},{"imageOffset":20035335,"symbol":"UIApplicationMain","symbolLocation":123,"imageIndex":15},{"imageOffset":2570951,"imageIndex":15},{"imageOffset":14187,"sourceFile":"\/<compiler-generated>","symbol":"static UIApplicationDelegate.main()","symbolLocation":123,"imageIndex":2},{"imageOffset":14055,"sourceFile":"\/<compiler-generated>","symbol":"static AppDelegate.$main()","symbolLocation":39,"imageIndex":2},{"imageOffset":16104,"sourceFile":"\/<compiler-generated>","symbol":"__debug_main_executable_dylib_entry_point","symbolLocation":24,"imageIndex":2},{"imageOffset":4399272922,"imageIndex":16},{"imageOffset":26497,"symbol":"start","symbolLocation":3457,"imageIndex":0}]},{"id":383580,"name":"com.apple.uikit.eventfetch-thread","threadState":{"r13":{"value":21592279046},"rax":{"value":268451845},"rflags":{"value":518},"cpu":{"value":0},"r14":{"value":48391396524032},"rsi":{"value":21592279046},"r8":{"value":0},"cr2":{"value":0},"rdx":{"value":8589934592},"r10":{"value":48391396524032},"r9":{"value":48391396524032},"r15":{"value":2},"rbx":{"value":123145439325568},"trap":{"value":133},"err":{"value":16777263},"r11":{"value":518},"rip":{"value":4398484302},"rbp":{"value":123145439325408},"rsp":{"value":123145439325304},"r12":{"value":48391396524032},"rcx":{"value":123145439325304},"flavor":"x86_THREAD_STATE","rdi":{"value":123145439325568}},"frames":[{"imageOffset":2894,"symbol":"mach_msg2_trap","symbolLocation":10,"imageIndex":5},{"imageOffset":61260,"symbol":"mach_msg2_internal","symbolLocation":83,"imageIndex":5},{"imageOffset":31651,"symbol":"mach_msg_overwrite","symbolLocation":574,"imageIndex":5},{"imageOffset":3655,"symbol":"mach_msg","symbolLocation":19,"imageIndex":5},{"imageOffset":600788,"symbol":"__CFRunLoopServiceMachPort","symbolLocation":145,"imageIndex":13},{"imageOffset":578447,"symbol":"__CFRunLoopRun","symbolLocation":1430,"imageIndex":13},{"imageOffset":575985,"symbol":"CFRunLoopRunSpecific","symbolLocation":536,"imageIndex":13},{"imageOffset":8367599,"symbol":"-[NSRunLoop(NSRunLoop) runMode:beforeDate:]","symbolLocation":213,"imageIndex":11},{"imageOffset":8368226,"symbol":"-[NSRunLoop(NSRunLoop) runUntilDate:]","symbolLocation":72,"imageIndex":11},{"imageOffset":20960757,"symbol":"-[UIEventFetcher threadMain]","symbolLocation":518,"imageIndex":15},{"imageOffset":8543337,"symbol":"__NSThread__start__","symbolLocation":1014,"imageIndex":11},{"imageOffset":24141,"symbol":"_pthread_start","symbolLocation":115,"imageIndex":6},{"imageOffset":6231,"symbol":"thread_start","symbolLocation":15,"imageIndex":6}]},{"id":383627,"name":"com.facebook.react.runtime.JavaScript","threadState":{"r13":{"value":21592279046},"rax":{"value":268451845},"rflags":{"value":518},"cpu":{"value":0},"r14":{"value":109964047679488},"rsi":{"value":21592279046},"r8":{"value":0},"cr2":{"value":0},"rdx":{"value":8589934592},"r10":{"value":109964047679488},"r9":{"value":109964047679488},"r15":{"value":2},"rbx":{"value":123145449508144},"trap":{"value":133},"err":{"value":16777263},"r11":{"value":518},"rip":{"value":4398484302},"rbp":{"value":123145449507984},"rsp":{"value":123145449507880},"r12":{"value":109964047679488},"rcx":{"value":123145449507880},"flavor":"x86_THREAD_STATE","rdi":{"value":123145449508144}},"frames":[{"imageOffset":2894,"symbol":"mach_msg2_trap","symbolLocation":10,"imageIndex":5},{"imageOffset":61260,"symbol":"mach_msg2_internal","symbolLocation":83,"imageIndex":5},{"imageOffset":31651,"symbol":"mach_msg_overwrite","symbolLocation":574,"imageIndex":5},{"imageOffset":3655,"symbol":"mach_msg","symbolLocation":19,"imageIndex":5},{"imageOffset":600788,"symbol":"__CFRunLoopServiceMachPort","symbolLocation":145,"imageIndex":13},{"imageOffset":578447,"symbol":"__CFRunLoopRun","symbolLocation":1430,"imageIndex":13},{"imageOffset":575985,"symbol":"CFRunLoopRunSpecific","symbolLocation":536,"imageIndex":13},{"imageOffset":14574979,"sourceLine":102,"sourceFile":"RCTJSThreadManager.mm","symbol":"+[RCTJSThreadManager runRunLoop]","imageIndex":2,"symbolLocation":387},{"imageOffset":8543337,"symbol":"__NSThread__start__","symbolLocation":1014,"imageIndex":11},{"imageOffset":24141,"symbol":"_pthread_start","symbolLocation":115,"imageIndex":6},{"imageOffset":6231,"symbol":"thread_start","symbolLocation":15,"imageIndex":6}]},{"id":383628,"name":"hades","threadState":{"r13":{"value":4294967552},"rax":{"value":260},"rflags":{"value":583},"cpu":{"value":0},"r14":{"value":105553172021488},"rsi":{"value":4294967552},"r8":{"value":0},"cr2":{"value":0},"rdx":{"value":0},"r10":{"value":0},"r9":{"value":160},"r15":{"value":0},"rbx":{"value":123145450049536},"trap":{"value":133},"err":{"value":33554737},"r11":{"value":582},"rip":{"value":4398495482},"rbp":{"value":123145450049280},"rsp":{"value":123145450049128},"r12":{"value":123145450049152},"rcx":{"value":123145450049128},"flavor":"x86_THREAD_STATE","rdi":{"value":105553172021488}},"frames":[{"imageOffset":14074,"symbol":"__psynch_cvwait","symbolLocation":10,"imageIndex":5},{"imageOffset":25334,"symbol":"_pthread_cond_wait","symbolLocation":988,"imageIndex":6},{"imageOffset":112556,"symbol":"std::__1::condition_variable::wait(std::__1::unique_lock<std::__1::mutex>&)","symbolLocation":18,"imageIndex":17},{"imageOffset":1922264,"symbol":"hermes::vm::HadesGC::Executor::worker()","symbolLocation":136,"imageIndex":3},{"imageOffset":1922074,"symbol":"void* std::__1::__thread_proxy[abi:nn180100]<std::__1::tuple<std::__1::unique_ptr<std::__1::__thread_struct, std::__1::default_delete<std::__1::__thread_struct>>, hermes::vm::HadesGC::Executor::Executor()::'lambda'()>>(void*)","symbolLocation":42,"imageIndex":3},{"imageOffset":24141,"symbol":"_pthread_start","symbolLocation":115,"imageIndex":6},{"imageOffset":6231,"symbol":"thread_start","symbolLocation":15,"imageIndex":6}]},{"id":383655,"name":"com.apple.CFStream.LegacyThread","threadState":{"r13":{"value":21592279046},"rax":{"value":268451845},"rflags":{"value":518},"cpu":{"value":0},"r14":{"value":149546466279424},"rsi":{"value":21592279046},"r8":{"value":0},"cr2":{"value":0},"rdx":{"value":8589934592},"r10":{"value":149546466279424},"r9":{"value":149546466279424},"r15":{"value":2},"rbx":{"value":123145450582048},"trap":{"value":133},"err":{"value":16777263},"r11":{"value":518},"rip":{"value":4398484302},"rbp":{"value":123145450581888},"rsp":{"value":123145450581784},"r12":{"value":149546466279424},"rcx":{"value":123145450581784},"flavor":"x86_THREAD_STATE","rdi":{"value":123145450582048}},"frames":[{"imageOffset":2894,"symbol":"mach_msg2_trap","symbolLocation":10,"imageIndex":5},{"imageOffset":61260,"symbol":"mach_msg2_internal","symbolLocation":83,"imageIndex":5},{"imageOffset":31651,"symbol":"mach_msg_overwrite","symbolLocation":574,"imageIndex":5},{"imageOffset":3655,"symbol":"mach_msg","symbolLocation":19,"imageIndex":5},{"imageOffset":600788,"symbol":"__CFRunLoopServiceMachPort","symbolLocation":145,"imageIndex":13},{"imageOffset":578447,"symbol":"__CFRunLoopRun","symbolLocation":1430,"imageIndex":13},{"imageOffset":575985,"symbol":"CFRunLoopRunSpecific","symbolLocation":536,"imageIndex":13},{"imageOffset":724372,"symbol":"_legacyStreamRunLoop_workThread","symbolLocation":251,"imageIndex":13},{"imageOffset":24141,"symbol":"_pthread_start","symbolLocation":115,"imageIndex":6},{"imageOffset":6231,"symbol":"thread_start","symbolLocation":15,"imageIndex":6}]},{"id":383664,"name":"com.facebook.SocketRocket.NetworkThread","threadState":{"r13":{"value":21592279046},"rax":{"value":268451845},"rflags":{"value":518},"cpu":{"value":0},"r14":{"value":163840117440512},"rsi":{"value":21592279046},"r8":{"value":0},"cr2":{"value":0},"rdx":{"value":8589934592},"r10":{"value":163840117440512},"r9":{"value":163840117440512},"r15":{"value":2},"rbx":{"value":123145451117920},"trap":{"value":133},"err":{"value":16777263},"r11":{"value":518},"rip":{"value":4398484302},"rbp":{"value":123145451117760},"rsp":{"value":123145451117656},"r12":{"value":163840117440512},"rcx":{"value":123145451117656},"flavor":"x86_THREAD_STATE","rdi":{"value":123145451117920}},"frames":[{"imageOffset":2894,"symbol":"mach_msg2_trap","symbolLocation":10,"imageIndex":5},{"imageOffset":61260,"symbol":"mach_msg2_internal","symbolLocation":83,"imageIndex":5},{"imageOffset":31651,"symbol":"mach_msg_overwrite","symbolLocation":574,"imageIndex":5},{"imageOffset":3655,"symbol":"mach_msg","symbolLocation":19,"imageIndex":5},{"imageOffset":600788,"symbol":"__CFRunLoopServiceMachPort","symbolLocation":145,"imageIndex":13},{"imageOffset":578447,"symbol":"__CFRunLoopRun","symbolLocation":1430,"imageIndex":13},{"imageOffset":575985,"symbol":"CFRunLoopRunSpecific","symbolLocation":536,"imageIndex":13},{"imageOffset":8367599,"symbol":"-[NSRunLoop(NSRunLoop) runMode:beforeDate:]","symbolLocation":213,"imageIndex":11},{"imageOffset":17538315,"sourceLine":71,"sourceFile":"SRRunLoopThread.m","symbol":"-[SRRunLoopThread main]","imageIndex":2,"symbolLocation":267},{"imageOffset":8543337,"symbol":"__NSThread__start__","symbolLocation":1014,"imageIndex":11},{"imageOffset":24141,"symbol":"_pthread_start","symbolLocation":115,"imageIndex":6},{"imageOffset":6231,"symbol":"thread_start","symbolLocation":15,"imageIndex":6}]},{"id":383665,"name":"com.apple.NSURLConnectionLoader","threadState":{"r13":{"value":21592279046},"rax":{"value":268451845},"rflags":{"value":518},"cpu":{"value":0},"r14":{"value":160541582557184},"rsi":{"value":21592279046},"r8":{"value":0},"cr2":{"value":0},"rdx":{"value":8589934592},"r10":{"value":160541582557184},"r9":{"value":160541582557184},"r15":{"value":2},"rbx":{"value":123145451654464},"trap":{"value":133},"err":{"value":16777263},"r11":{"value":518},"rip":{"value":4398484302},"rbp":{"value":123145451654304},"rsp":{"value":123145451654200},"r12":{"value":160541582557184},"rcx":{"value":123145451654200},"flavor":"x86_THREAD_STATE","rdi":{"value":123145451654464}},"frames":[{"imageOffset":2894,"symbol":"mach_msg2_trap","symbolLocation":10,"imageIndex":5},{"imageOffset":61260,"symbol":"mach_msg2_internal","symbolLocation":83,"imageIndex":5},{"imageOffset":31651,"symbol":"mach_msg_overwrite","symbolLocation":574,"imageIndex":5},{"imageOffset":3655,"symbol":"mach_msg","symbolLocation":19,"imageIndex":5},{"imageOffset":600788,"symbol":"__CFRunLoopServiceMachPort","symbolLocation":145,"imageIndex":13},{"imageOffset":578447,"symbol":"__CFRunLoopRun","symbolLocation":1430,"imageIndex":13},{"imageOffset":575985,"symbol":"CFRunLoopRunSpecific","symbolLocation":536,"imageIndex":13},{"imageOffset":2256440,"symbol":"+[__CFN_CoreSchedulingSetRunnable _run:]","symbolLocation":447,"imageIndex":18},{"imageOffset":8543337,"symbol":"__NSThread__start__","symbolLocation":1014,"imageIndex":11},{"imageOffset":24141,"symbol":"_pthread_start","symbolLocation":115,"imageIndex":6},{"imageOffset":6231,"symbol":"thread_start","symbolLocation":15,"imageIndex":6}]},{"id":383666,"name":"com.apple.CFSocket.private","threadState":{"r13":{"value":0},"rax":{"value":4},"rflags":{"value":583},"cpu":{"value":0},"r14":{"value":105553116349760},"rsi":{"value":105553116349760},"r8":{"value":0},"cr2":{"value":0},"rdx":{"value":105553116349776},"r10":{"value":0},"r9":{"value":0},"r15":{"value":1},"rbx":{"value":140704251895016,"symbolLocation":0,"symbol":"__CFActiveSocketsLock"},"trap":{"value":133},"err":{"value":33554525},"r11":{"value":582},"rip":{"value":4398520782},"rbp":{"value":123145452195760},"rsp":{"value":123145452162008},"r12":{"value":105553116349776},"rcx":{"value":123145452162008},"flavor":"x86_THREAD_STATE","rdi":{"value":32}},"frames":[{"imageOffset":39374,"symbol":"__select","symbolLocation":10,"imageIndex":5},{"imageOffset":659784,"symbol":"__CFSocketManager","symbolLocation":670,"imageIndex":13},{"imageOffset":24141,"symbol":"_pthread_start","symbolLocation":115,"imageIndex":6},{"imageOffset":6231,"symbol":"thread_start","symbolLocation":15,"imageIndex":6}]},{"id":383714,"name":"hades","threadState":{"r13":{"value":4294967552},"rax":{"value":260},"rflags":{"value":583},"cpu":{"value":0},"r14":{"value":105553171958240},"rsi":{"value":4294967552},"r8":{"value":0},"cr2":{"value":0},"rdx":{"value":0},"r10":{"value":0},"r9":{"value":160},"r15":{"value":0},"rbx":{"value":123145452732416},"trap":{"value":133},"err":{"value":33554737},"r11":{"value":582},"rip":{"value":4398495482},"rbp":{"value":123145452732160},"rsp":{"value":123145452732008},"r12":{"value":123145452732032},"rcx":{"value":123145452732008},"flavor":"x86_THREAD_STATE","rdi":{"value":105553171958240}},"frames":[{"imageOffset":14074,"symbol":"__psynch_cvwait","symbolLocation":10,"imageIndex":5},{"imageOffset":25334,"symbol":"_pthread_cond_wait","symbolLocation":988,"imageIndex":6},{"imageOffset":112556,"symbol":"std::__1::condition_variable::wait(std::__1::unique_lock<std::__1::mutex>&)","symbolLocation":18,"imageIndex":17},{"imageOffset":1922264,"symbol":"hermes::vm::HadesGC::Executor::worker()","symbolLocation":136,"imageIndex":3},{"imageOffset":1922074,"symbol":"void* std::__1::__thread_proxy[abi:nn180100]<std::__1::tuple<std::__1::unique_ptr<std::__1::__thread_struct, std::__1::default_delete<std::__1::__thread_struct>>, hermes::vm::HadesGC::Executor::Executor()::'lambda'()>>(void*)","symbolLocation":42,"imageIndex":3},{"imageOffset":24141,"symbol":"_pthread_start","symbolLocation":115,"imageIndex":6},{"imageOffset":6231,"symbol":"thread_start","symbolLocation":15,"imageIndex":6}]},{"id":385184,"frames":[],"threadState":{"r13":{"value":0},"rax":{"value":33554800},"rflags":{"value":512},"cpu":{"value":0},"r14":{"value":1},"rsi":{"value":19219},"r8":{"value":409604},"cr2":{"value":0},"rdx":{"value":123145440415744},"r10":{"value":0},"r9":{"value":18446744073709551615},"r15":{"value":123145440938872},"rbx":{"value":123145440940032},"trap":{"value":133},"err":{"value":33554800},"r11":{"value":582},"rip":{"value":4397983796},"rbp":{"value":0},"rsp":{"value":123145440940032},"r12":{"value":5193733},"rcx":{"value":0},"flavor":"x86_THREAD_STATE","rdi":{"value":123145440940032}}},{"id":385186,"frames":[],"threadState":{"r13":{"value":0},"rax":{"value":33554800},"rflags":{"value":512},"cpu":{"value":0},"r14":{"value":1},"rsi":{"value":24587},"r8":{"value":409604},"cr2":{"value":0},"rdx":{"value":123145441488896},"r10":{"value":0},"r9":{"value":18446744073709551615},"r15":{"value":123145442012024},"rbx":{"value":123145442013184},"trap":{"value":133},"err":{"value":33554800},"r11":{"value":582},"rip":{"value":4397983796},"rbp":{"value":0},"rsp":{"value":123145442013184},"r12":{"value":5193734},"rcx":{"value":0},"flavor":"x86_THREAD_STATE","rdi":{"value":123145442013184}}},{"id":385799,"frames":[],"threadState":{"r13":{"value":0},"rax":{"value":33554800},"rflags":{"value":512},"cpu":{"value":0},"r14":{"value":1},"rsi":{"value":25115},"r8":{"value":409604},"cr2":{"value":0},"rdx":{"value":123145436659712},"r10":{"value":0},"r9":{"value":18446744073709551615},"r15":{"value":123145437182840},"rbx":{"value":123145437184000},"trap":{"value":133},"err":{"value":33554800},"r11":{"value":582},"rip":{"value":4397983796},"rbp":{"value":0},"rsp":{"value":123145437184000},"r12":{"value":5193734},"rcx":{"value":0},"flavor":"x86_THREAD_STATE","rdi":{"value":123145437184000}}},{"id":385841,"frames":[],"threadState":{"r13":{"value":0},"rax":{"value":33554800},"rflags":{"value":512},"cpu":{"value":0},"r14":{"value":1},"rsi":{"value":39267},"r8":{"value":409604},"cr2":{"value":0},"rdx":{"value":123145437196288},"r10":{"value":0},"r9":{"value":18446744073709551615},"r15":{"value":123145437719424},"rbx":{"value":123145437720576},"trap":{"value":133},"err":{"value":33554800},"r11":{"value":582},"rip":{"value":4397983796},"rbp":{"value":0},"rsp":{"value":123145437720576},"r12":{"value":1982472},"rcx":{"value":0},"flavor":"x86_THREAD_STATE","rdi":{"value":123145437720576}}},{"id":385842,"frames":[],"threadState":{"r13":{"value":0},"rax":{"value":33554800},"rflags":{"value":512},"cpu":{"value":0},"r14":{"value":1},"rsi":{"value":54827},"r8":{"value":409604},"cr2":{"value":0},"rdx":{"value":123145437732864},"r10":{"value":0},"r9":{"value":18446744073709551615},"r15":{"value":123145438255992},"rbx":{"value":123145438257152},"trap":{"value":133},"err":{"value":33554800},"r11":{"value":582},"rip":{"value":4397983796},"rbp":{"value":0},"rsp":{"value":123145438257152},"r12":{"value":5193733},"rcx":{"value":0},"flavor":"x86_THREAD_STATE","rdi":{"value":123145438257152}}},{"id":385988,"frames":[],"threadState":{"r13":{"value":0},"rax":{"value":33554800},"rflags":{"value":512},"cpu":{"value":0},"r14":{"value":1},"rsi":{"value":128547},"r8":{"value":409604},"cr2":{"value":0},"rdx":{"value":123145438269440},"r10":{"value":0},"r9":{"value":18446744073709551615},"r15":{"value":123145438792568},"rbx":{"value":123145438793728},"trap":{"value":133},"err":{"value":33554800},"r11":{"value":582},"rip":{"value":4397983796},"rbp":{"value":0},"rsp":{"value":123145438793728},"r12":{"value":5193734},"rcx":{"value":0},"flavor":"x86_THREAD_STATE","rdi":{"value":123145438793728}}},{"id":385989,"frames":[],"threadState":{"r13":{"value":0},"rax":{"value":0},"rflags":{"value":512},"cpu":{"value":0},"r14":{"value":0},"rsi":{"value":0},"r8":{"value":278532},"cr2":{"value":0},"rdx":{"value":123145439342592},"r10":{"value":0},"r9":{"value":18446744073709551615},"r15":{"value":0},"rbx":{"value":0},"trap":{"value":0},"err":{"value":0},"r11":{"value":0},"rip":{"value":4397983796},"rbp":{"value":0},"rsp":{"value":123145439866880},"r12":{"value":0},"rcx":{"value":0},"flavor":"x86_THREAD_STATE","rdi":{"value":123145439866880}}}],
  "usedImages" : [
  {
    "source" : "P",
    "arch" : "x86_64",
    "base" : 4495360000,
    "size" : 647168,
    "uuid" : "759d71bc-86dc-3d9c-a062-86fc312218ea",
    "path" : "\/usr\/lib\/dyld",
    "name" : "dyld"
  },
  {
    "source" : "P",
    "arch" : "x86_64",
    "base" : 4397912064,
    "CFBundleShortVersionString" : "1.0",
    "CFBundleIdentifier" : "org.reactjs.native.example.rageed",
    "size" : 20480,
    "uuid" : "dcb4f930-550d-350e-8881-0b2d2ec31677",
    "path" : "\/Users\/USER\/Library\/Developer\/CoreSimulator\/Devices\/74E74D8E-22A1-46FC-875C-327823326189\/data\/Containers\/Bundle\/Application\/90083FDD-9098-43CD-96D6-47F4FF5687EB\/rageed.app\/rageed",
    "name" : "rageed",
    "CFBundleVersion" : "1"
  },
  {
    "source" : "P",
    "arch" : "x86_64",
    "base" : 4496535552,
    "size" : 21245952,
    "uuid" : "dfe6049f-ace5-3fa0-bda8-8cbf93244a0f",
    "path" : "\/Users\/USER\/Library\/Developer\/CoreSimulator\/Devices\/74E74D8E-22A1-46FC-875C-327823326189\/data\/Containers\/Bundle\/Application\/90083FDD-9098-43CD-96D6-47F4FF5687EB\/rageed.app\/rageed.debug.dylib",
    "name" : "rageed.debug.dylib"
  },
  {
    "source" : "P",
    "arch" : "x86_64",
    "base" : 4407152640,
    "CFBundleShortVersionString" : "0.12.0",
    "CFBundleIdentifier" : "dev.hermesengine.iphonesimulator",
    "size" : 3948544,
    "uuid" : "ee44bf2b-adc4-3baa-aafa-0aecf8d50822",
    "path" : "\/Users\/USER\/Library\/Developer\/CoreSimulator\/Devices\/74E74D8E-22A1-46FC-875C-327823326189\/data\/Containers\/Bundle\/Application\/90083FDD-9098-43CD-96D6-47F4FF5687EB\/rageed.app\/Frameworks\/hermesvm.framework\/hermesvm",
    "name" : "hermesvm",
    "CFBundleVersion" : "0.12.0"
  },
  {
    "source" : "P",
    "arch" : "x86_64",
    "base" : 4398379008,
    "size" : 40960,
    "uuid" : "c56e7748-cfcf-3593-8dd3-5b9b10ce582f",
    "path" : "\/usr\/lib\/system\/libsystem_platform.dylib",
    "name" : "libsystem_platform.dylib"
  },
  {
    "source" : "P",
    "arch" : "x86_64",
    "base" : 4398481408,
    "size" : 253952,
    "uuid" : "ef8302be-014f-3db4-9ed0-9e997e835ee3",
    "path" : "\/usr\/lib\/system\/libsystem_kernel.dylib",
    "name" : "libsystem_kernel.dylib"
  },
  {
    "source" : "P",
    "arch" : "x86_64",
    "base" : 4397977600,
    "size" : 53248,
    "uuid" : "920c9bb7-cc5c-3c2c-bb42-bacb3608a18a",
    "path" : "\/usr\/lib\/system\/libsystem_pthread.dylib",
    "name" : "libsystem_pthread.dylib"
  },
  {
    "source" : "P",
    "arch" : "x86_64",
    "base" : 4401729536,
    "size" : 53248,
    "uuid" : "096601b4-8741-357b-9c57-9b9ab3543c3d",
    "path" : "\/Volumes\/VOLUME\/*\/libobjc-trampolines.dylib",
    "name" : "libobjc-trampolines.dylib"
  },
  {
    "source" : "P",
    "arch" : "x86_64",
    "base" : 140712097296384,
    "size" : 34956,
    "uuid" : "07bf4d70-647e-337e-a6fb-2ab45df21f8f",
    "path" : "\/Volumes\/VOLUME\/*\/libunwind.dylib",
    "name" : "libunwind.dylib"
  },
  {
    "source" : "P",
    "arch" : "x86_64",
    "base" : 140703157854208,
    "size" : 94204,
    "uuid" : "f8debb06-1a92-3e80-bcb6-f8167d8ca256",
    "path" : "\/Volumes\/VOLUME\/*\/libc++abi.dylib",
    "name" : "libc++abi.dylib"
  },
  {
    "source" : "P",
    "arch" : "x86_64",
    "base" : 140703155441664,
    "size" : 239801,
    "uuid" : "cbb2ef6f-c256-3e3c-b6a3-2b27a0d66038",
    "path" : "\/Volumes\/VOLUME\/*\/libobjc.A.dylib",
    "name" : "libobjc.A.dylib"
  },
  {
    "source" : "P",
    "arch" : "x86_64",
    "base" : 140703163076608,
    "CFBundleShortVersionString" : "6.9",
    "CFBundleIdentifier" : "com.apple.Foundation",
    "size" : 13248072,
    "uuid" : "785f30bb-11a6-3dd2-a1f1-0b9ba111f637",
    "path" : "\/Volumes\/VOLUME\/*\/Foundation.framework\/Foundation",
    "name" : "Foundation",
    "CFBundleVersion" : "3423"
  },
  {
    "source" : "P",
    "arch" : "x86_64",
    "base" : 140703156580352,
    "size" : 277682,
    "uuid" : "7430ce42-f66f-3ffa-ae28-0ce1fe6ef7e6",
    "path" : "\/Volumes\/VOLUME\/*\/libdispatch.dylib",
    "name" : "libdispatch.dylib"
  },
  {
    "source" : "P",
    "arch" : "x86_64",
    "base" : 140703158845440,
    "CFBundleShortVersionString" : "6.9",
    "CFBundleIdentifier" : "com.apple.CoreFoundation",
    "size" : 3731453,
    "uuid" : "5d9af873-9fcf-3d9d-bf79-3d5d55d9279f",
    "path" : "\/Volumes\/VOLUME\/*\/CoreFoundation.framework\/CoreFoundation",
    "name" : "CoreFoundation",
    "CFBundleVersion" : "3423"
  },
  {
    "source" : "P",
    "arch" : "x86_64",
    "base" : 140703465553920,
    "CFBundleShortVersionString" : "1.0",
    "CFBundleIdentifier" : "com.apple.GraphicsServices",
    "size" : 31627,
    "uuid" : "d9824474-e44c-35fa-939c-334f7df2634a",
    "path" : "\/Volumes\/VOLUME\/*\/GraphicsServices.framework\/GraphicsServices",
    "name" : "GraphicsServices",
    "CFBundleVersion" : "1.0"
  },
  {
    "source" : "P",
    "arch" : "x86_64",
    "base" : 140703241510912,
    "CFBundleShortVersionString" : "1.0",
    "CFBundleIdentifier" : "com.apple.UIKitCore",
    "size" : 36153870,
    "uuid" : "68b71d96-64d5-30d1-b833-e702ebc8f60b",
    "path" : "\/Volumes\/VOLUME\/*\/UIKitCore.framework\/UIKitCore",
    "name" : "UIKitCore",
    "CFBundleVersion" : "8444.1.105"
  },
  {
    "size" : 0,
    "source" : "A",
    "base" : 0,
    "uuid" : "00000000-0000-0000-0000-000000000000"
  },
  {
    "source" : "P",
    "arch" : "x86_64",
    "base" : 140703158173696,
    "size" : 520184,
    "uuid" : "83981761-2066-3355-8755-1d1de17cb5e9",
    "path" : "\/Volumes\/VOLUME\/*\/libc++.1.dylib",
    "name" : "libc++.1.dylib"
  },
  {
    "source" : "P",
    "arch" : "x86_64",
    "base" : 140703236153344,
    "CFBundleShortVersionString" : "1.0",
    "CFBundleIdentifier" : "com.apple.CFNetwork",
    "size" : 3769283,
    "uuid" : "88f207b8-1f9b-3f8e-9f93-6c3e5c26a06f",
    "path" : "\/Volumes\/VOLUME\/*\/CFNetwork.framework\/CFNetwork",
    "name" : "CFNetwork",
    "CFBundleVersion" : "3826.500.111.2.2"
  }
],
  "sharedCache" : {
  "base" : 140703128616960,
  "size" : 21474836480,
  "uuid" : "0d2d727a-5459-3cf3-bf9b-3f24c556f65f"
},
  "vmSummary" : "ReadOnly portion of Libraries: Total=1.2G resident=0K(0%) swapped_out_or_unallocated=1.2G(100%)\nWritable regions: Total=788.2M written=0K(0%) resident=0K(0%) swapped_out=0K(0%) unallocated=788.2M(100%)\n\n                                VIRTUAL   REGION \nREGION TYPE                        SIZE    COUNT (non-coalesced) \n===========                     =======  ======= \nAccelerate framework               128K        1 \nActivity Tracing                   256K        1 \nCG raster data                    48.8M      141 \nColorSync                           80K        5 \nCoreAnimation                     5088K      102 \nFoundation                          16K        1 \nKernel Alloc Once                    8K        1 \nMALLOC                           733.2M      142 \nMALLOC guard page                   48K       12 \nSQLite page cache                  512K        4 \nSTACK GUARD                       56.1M       16 \nStack                             16.1M       16 \nVM_ALLOCATE                       34.1M       28 \nVM_ALLOCATE (reserved)               4K        1         reserved VM address space (unallocated)\n__DATA                            33.1M      776 \n__DATA_CONST                      91.7M      798 \n__DATA_DIRTY                        47K       15 \n__FONT_DATA                        2352        1 \n__LINKEDIT                       257.1M       11 \n__OBJC_RO                         61.2M        1 \n__OBJC_RW                         2723K        1 \n__TEXT                             1.0G      811 \n__TPRO_CONST                         4K        1 \ndyld private memory               28.3G       32 \nlibnetwork                         128K        8 \nmapped file                      371.7M      131 \nshared memory                       24K        3 \n===========                     =======  ======= \nTOTAL                             30.9G     3060 \nTOTAL, minus reserved VM space    30.9G     3060 \n",
  "legacyInfo" : {
  "threadTriggered" : {
    "queue" : "com.apple.main-thread"
  }
},
  "logWritingSignature" : "f94fc786dcffe308f2dd649186cf34a1fbfb920a",
  "bug_type" : "309",
  "roots_installed" : 0,
  "trmStatus" : 2105856,
  "trialInfo" : {
  "rollouts" : [
    {
      "rolloutId" : "5f72dc58705eff005a46b3a9",
      "factorPackIds" : [

      ],
      "deploymentId" : 240000015
    },
    {
      "rolloutId" : "654d8c0661e7447155256fcd",
      "factorPackIds" : [
        "67fda5c1de48286df88e1359"
      ],
      "deploymentId" : 240000311
    }
  ],
  "experiments" : [

  ]
}
}

 