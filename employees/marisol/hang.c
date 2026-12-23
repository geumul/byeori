// A disk that stops answering, or is full, for probe-copy-hang.mjs. LD_PRELOAD. Node's own fs.stat gets past it (a bare syscall). HANG_DIR: the folder. HANG_FLAG: a file; its first letter: h = hang, f = full, anything else or no file = fine.
#define _GNU_SOURCE
#include <dlfcn.h>
#include <dirent.h>
#include <errno.h>
#include <fcntl.h>
#include <limits.h>
#include <stdarg.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/stat.h>
#include <sys/syscall.h>
#include <unistd.h>
static char mode(void){ const char*f=getenv("HANG_FLAG"); if(!f) return 0; int fd=syscall(SYS_openat,AT_FDCWD,f,O_RDONLY); if(fd<0) return 0; char c=0; if(syscall(SYS_read,fd,&c,1)<1) c=0; syscall(SYS_close,fd); return c; }
static int in(const char*p){ const char*d=getenv("HANG_DIR"); return d&&p&&!strncmp(p,d,strlen(d)); }
static void maybe(const char*p){ while(in(p)&&mode()=='h') usleep(100000); }
static int infd(int fd){ char l[64],b[PATH_MAX]; snprintf(l,64,"/proc/self/fd/%d",fd); ssize_t n=readlink(l,b,PATH_MAX-1); if(n<0) return 0; b[n]=0; return in(b); }
#define REAL(n) static __typeof__(&n) r; if(!r) r=(__typeof__(&n))dlsym(RTLD_NEXT,#n)
int scandir(const char*p,struct dirent***l,int(*f)(const struct dirent*),int(*c)(const struct dirent**,const struct dirent**)){ REAL(scandir); maybe(p); return r(p,l,f,c); }
int scandir64(const char*p,struct dirent64***l,int(*f)(const struct dirent64*),int(*c)(const struct dirent64**,const struct dirent64**)){ REAL(scandir64); maybe(p); return r(p,l,f,c); }
int open(const char*p,int fl,...){ va_list a; va_start(a,fl); int m=va_arg(a,int); va_end(a); REAL(open); maybe(p); return r(p,fl,m); }
int open64(const char*p,int fl,...){ va_list a; va_start(a,fl); int m=va_arg(a,int); va_end(a); REAL(open64); maybe(p); return r(p,fl,m); }
int unlink(const char*p){ REAL(unlink); maybe(p); return r(p); }
int remove(const char*p){ REAL(remove); maybe(p); return r(p); }
int lstat(const char*p,struct stat*s){ REAL(lstat); maybe(p); return r(p,s); }
int unlinkat(int d,const char*p,int f){ REAL(unlinkat); maybe(p); return r(d,p,f); }
int rename(const char*a,const char*b){ REAL(rename); maybe(b); return r(a,b); }
int stat(const char*p,struct stat*s){ REAL(stat); maybe(p); return r(p,s); }
int stat64(const char*p,struct stat64*s){ REAL(stat64); maybe(p); return r(p,s); }
int statx(int d,const char*restrict p,int f,unsigned m,struct statx*restrict s){ REAL(statx); maybe(p); return r(d,p,f,m,s); }
int access(const char*p,int m){ REAL(access); maybe(p); return r(p,m); }
static int full(int fd){ char m=mode(); if((m=='h'||m=='f')&&infd(fd)){ while(mode()=='h') usleep(100000); if(mode()=='f'){ errno=ENOSPC; return 1; } } return 0; }
ssize_t write(int fd,const void*b,size_t n){ REAL(write); if(full(fd)) return -1; return r(fd,b,n); }
ssize_t pwrite(int fd,const void*b,size_t n,off_t o){ REAL(pwrite); if(full(fd)) return -1; return r(fd,b,n,o); }
ssize_t pwrite64(int fd,const void*b,size_t n,off64_t o){ REAL(pwrite64); if(full(fd)) return -1; return r(fd,b,n,o); }
