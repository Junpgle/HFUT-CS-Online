/* 历年试卷补录：题号按原卷；原图采用 SVG 重绘，参考答案为独立整理。2025 版知识点标签直接使用，不经过旧标签迁移。 */
import type { NetPaper } from './types';
const additionalExamPapers: NetPaper[] = [
  {
    "id": "paper-tech-2018",
    "title": "2018～2019 学年第一学期期末试卷（计算机网络技术）",
    "source": "《计算机网络技术》18-19学年第一学期期末试卷.pdf",
    "answerSource": "原卷未提供可核实的标准答案；本站整理参考答案与解析，原卷歧义单独说明。",
    "meta": "填空14分 · 单选56分 · 问答8分（原卷合计78分）",
    "sections": [
      {
        "title": "一、填空题",
        "short": "填空",
        "questionIds": [
          "paper-tech-2018-f1",
          "paper-tech-2018-f2",
          "paper-tech-2018-f3",
          "paper-tech-2018-f4",
          "paper-tech-2018-f5",
          "paper-tech-2018-f6"
        ]
      },
      {
        "title": "二、单项选择题",
        "short": "单选",
        "questionIds": [
          "paper-tech-2018-s1",
          "paper-tech-2018-s2",
          "paper-tech-2018-s3",
          "paper-tech-2018-s4",
          "paper-tech-2018-s5",
          "paper-tech-2018-s6",
          "paper-tech-2018-s7",
          "paper-tech-2018-s8",
          "paper-tech-2018-s9",
          "paper-tech-2018-s10",
          "paper-tech-2018-s11",
          "paper-tech-2018-s12",
          "paper-tech-2018-s13",
          "paper-tech-2018-s14",
          "paper-tech-2018-s15",
          "paper-tech-2018-s16",
          "paper-tech-2018-s17",
          "paper-tech-2018-s18",
          "paper-tech-2018-s19",
          "paper-tech-2018-s20",
          "paper-tech-2018-s21",
          "paper-tech-2018-s22",
          "paper-tech-2018-s23",
          "paper-tech-2018-s24",
          "paper-tech-2018-s25",
          "paper-tech-2018-s26",
          "paper-tech-2018-s27",
          "paper-tech-2018-s28"
        ]
      },
      {
        "title": "三、问答题",
        "short": "问答",
        "questionIds": [
          "paper-tech-2018-e1"
        ]
      }
    ],
    "questions": [
      {
        "id": "paper-tech-2018-f1",
        "kind": "fill",
        "question": "现有一计算机要和另一设备进行通信，要实现此目标首先要考虑通过何种接口把计算机和相应设备连接起来，解决此问题属于____层的任务。",
        "answer": "物理｜物理层",
        "explanation": "物理层规定接口机械、电气、功能和规程特性。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-system",
            "text": "物理层与信道"
          }
        ]
      },
      {
        "id": "paper-tech-2018-f2",
        "kind": "fill",
        "question": "网络协议中规定数据与控制信息的结构或格式的要素称为____。",
        "answer": "语法",
        "explanation": "语法描述格式，语义描述含义，同步描述时序。",
        "tags": [
          {
            "deck": 2,
            "sec": "sec-ch2-src-protocol",
            "text": "网络协议"
          }
        ]
      },
      {
        "id": "paper-tech-2018-f3",
        "kind": "fill",
        "question": "以太网中用来解决碰撞检测问题的协议是____。",
        "answer": "CSMA/CD｜载波侦听多点接入碰撞检测",
        "explanation": "适用于共享半双工以太网。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-csma",
            "text": "CSMA"
          }
        ]
      },
      {
        "id": "paper-tech-2018-f4",
        "kind": "fill",
        "question": "一主机的IP地址配置为192.168.1.129，子网掩码配置为255.255.255.128，则此主机所在网络的网络地址为____。",
        "answer": "192.168.1.128",
        "explanation": "129按位与128得128。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-subnet",
            "text": "子网划分"
          }
        ]
      },
      {
        "id": "paper-tech-2018-f5",
        "kind": "fill",
        "question": "10BASE-T以太网的数据速率为____，主机到集线器的最大线缆长度为____。",
        "answer": "10Mb/s、100米｜10Mbps、100m",
        "explanation": "10BASE-T为10 Mb/s双绞线以太网，链路通常最大100m。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-traditional",
            "text": "以太网"
          }
        ]
      },
      {
        "id": "paper-tech-2018-f6",
        "kind": "fill",
        "question": "IP地址就是给每个连接在因特网上的主机（或路由器）分配一个在全世界范围是唯一的____bit的标识符。",
        "answer": "32",
        "explanation": "此处指IPv4；私有地址等并非全球唯一。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-services",
            "text": "IP"
          }
        ]
      },
      {
        "id": "paper-tech-2018-s1",
        "kind": "single",
        "question": "两个实体之间的通信不需要先建立好连接的通信方式为（　）的特点。",
        "answer": "B",
        "explanation": "无连接服务无需先建立逻辑连接。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-switch",
            "text": "交换技术"
          }
        ],
        "options": [
          "面向连接",
          "无连接",
          "面向连接和无连接",
          "以上都不对"
        ]
      },
      {
        "id": "paper-tech-2018-s2",
        "kind": "single",
        "question": "总线式以太网所采用的传输方式为（　）。",
        "answer": "B",
        "explanation": "共享总线上各站都能检测到发送信号。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-traditional",
            "text": "以太网"
          }
        ],
        "options": [
          "“存储转发”式",
          "广播式",
          "电路交换式",
          "分散控制式"
        ]
      },
      {
        "id": "paper-tech-2018-s3",
        "kind": "single",
        "question": "（　）可用于流量控制。",
        "answer": "D",
        "explanation": "滑动窗口限制未确认数据量。",
        "tags": [
          {
            "deck": 4,
            "sec": "sec-ch4-src-window",
            "text": "滑动窗口"
          }
        ],
        "options": [
          "FCS",
          "重传",
          "计时器",
          "滑动窗口"
        ]
      },
      {
        "id": "paper-tech-2018-s4",
        "kind": "single",
        "question": "一个主机IP层使用IP数据报首部中的（　）域识别应把收到的IP数据报的数据部分交给哪个协议软件。",
        "answer": "D",
        "explanation": "协议字段表示上层协议编号。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-services",
            "text": "IP"
          }
        ],
        "options": [
          "版本",
          "首部长度",
          "目的IP地址",
          "协议"
        ]
      },
      {
        "id": "paper-tech-2018-s5",
        "kind": "single",
        "question": "两台PC通过RS-232-C接口进行通信，发送数据的PC的波特率设置为9600波特，接收数据的PC的波特率设为4800波特，则接收数据的PC（　）。",
        "answer": "D",
        "explanation": "波特率不匹配，无法保证正确解码；是否产生字节取决于信号及硬件，题目没有足够条件保证A或B。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-system",
            "text": "物理层与信道"
          }
        ],
        "options": [
          "收不到任何数据",
          "能收到部分数据",
          "能正确接收发送的数据",
          "不能确定是否能收到数据"
        ]
      },
      {
        "id": "paper-tech-2018-s6",
        "kind": "single",
        "question": "通过RS-232-C接口通信的两台PC不使用（　）。",
        "answer": "C",
        "explanation": "按直接串口点到点通信的教材假设，不需要网络层路由；若运行PPP/IP则可以使用网络层，原题条件不足。",
        "tags": [
          {
            "deck": 2,
            "sec": "sec-ch2-src-osi",
            "text": "OSI 模型"
          }
        ],
        "options": [
          "物理层",
          "数据链路层",
          "网络层",
          "应用层"
        ]
      },
      {
        "id": "paper-tech-2018-s7",
        "kind": "single",
        "question": "一主机的TCP协议软件收到一TCP报文段后，通过（　）识别此分组数据应交给运行在主机中的哪个应用进程。",
        "answer": "C",
        "explanation": "目的端口用于本机分用；完整TCP连接还由四元组区分。",
        "tags": [
          {
            "deck": 7,
            "sec": "sec-ch7-src-overview",
            "text": "运输层"
          }
        ],
        "options": [
          "目的IP地址",
          "源IP地址",
          "目的端口",
          "源端口"
        ]
      },
      {
        "id": "paper-tech-2018-s8",
        "kind": "single",
        "question": "一主机IP地址为192.168.1.1，子网掩码为255.255.255.248，则该主机所在网络能够连接的主机数量总共为（　）台。",
        "answer": "B",
        "explanation": "/29有8个地址，扣除网络与广播地址得6。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-subnet",
            "text": "子网划分"
          }
        ],
        "options": [
          "7",
          "6",
          "5",
          "不能确定"
        ]
      },
      {
        "id": "paper-tech-2018-s9",
        "kind": "single",
        "question": "若两台主机网络层之间能互相通信，则它们的（　）层之间必然能互相通信。",
        "answer": "C",
        "explanation": "按分层依赖关系选数据链路；跨网情形下是逐跳链路层服务，不代表端到端直接链路层通信。",
        "tags": [
          {
            "deck": 2,
            "sec": "sec-ch2-src-osi",
            "text": "OSI 模型"
          }
        ],
        "options": [
          "应用",
          "运输",
          "数据链路",
          "以上都对"
        ]
      },
      {
        "id": "paper-tech-2018-s10",
        "kind": "single",
        "question": "下列属于五层分层（物理层、数据链路层、网络层、运输层和应用层）结构的是（　）。",
        "answer": "D",
        "explanation": "经典TCP/IP四层，OSI七层，五层是教学综合模型。",
        "tags": [
          {
            "deck": 2,
            "sec": "sec-ch2-src-osi",
            "text": "OSI 模型"
          }
        ],
        "options": [
          "TCP/IP体系结构",
          "OSI计算机体系模型",
          "A、B都是",
          "以上都不对"
        ]
      },
      {
        "id": "paper-tech-2018-s11",
        "kind": "single",
        "question": "发送数据时，数据块从结点进入到传输媒体所需要的时间称为（　）。",
        "answer": "A",
        "explanation": "发送时延=数据长度/发送速率。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-definition",
            "text": "网络概述"
          }
        ],
        "options": [
          "发送时延",
          "传播时延",
          "处理时延",
          "往返时延"
        ]
      },
      {
        "id": "paper-tech-2018-s12",
        "kind": "single",
        "question": "下列哪个设备扩展局域网后会导致冲突域的扩大（　）。",
        "answer": "C",
        "explanation": "集线器重复信号，不隔离碰撞域。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-extend",
            "text": "网桥与交换机"
          }
        ],
        "options": [
          "路由器",
          "交换机",
          "集线器",
          "以上都不对"
        ]
      },
      {
        "id": "paper-tech-2018-s13",
        "kind": "single",
        "question": "以太网交换机根据（　）转发帧。",
        "answer": "C",
        "explanation": "源MAC用于学习，目的MAC用于转发决策。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-extend",
            "text": "网桥与交换机"
          }
        ],
        "options": [
          "目的IP地址",
          "源IP地址",
          "目的MAC地址",
          "源MAC地址"
        ]
      },
      {
        "id": "paper-tech-2018-s14",
        "kind": "single",
        "question": "透明网桥转发表的建立是基于（　）。",
        "answer": "C",
        "explanation": "从收到帧的源MAC和入端口学习。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-extend",
            "text": "网桥与交换机"
          }
        ],
        "options": [
          "人工配置",
          "所转发的帧的目的MAC地址",
          "所转发的帧的源MAC地址",
          "以上都不对"
        ]
      },
      {
        "id": "paper-tech-2018-s15",
        "kind": "single",
        "question": "以下不属于局域网的拓扑结构的是（　）。",
        "answer": "D",
        "explanation": "旧教材典型LAN拓扑为星、总线、环、树；现代LAN也可网状部署。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-topology",
            "text": "拓扑结构"
          }
        ],
        "options": [
          "星形网",
          "树形网",
          "环形网",
          "网状网"
        ]
      },
      {
        "id": "paper-tech-2018-s16",
        "kind": "single",
        "question": "指明接口所用接线器的形状和尺寸、引线数目和排列、固定和锁定装置等是物理层的（　）。",
        "answer": "A",
        "explanation": "机械特性描述连接器物理形状和结构。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-system",
            "text": "物理层与信道"
          }
        ],
        "options": [
          "机械特性",
          "电气特性",
          "功能特性",
          "规程特性"
        ]
      },
      {
        "id": "paper-tech-2018-s17",
        "kind": "single",
        "question": "以太网网卡所实现的协议是（　）。",
        "answer": "B",
        "explanation": "传统以太网MAC采用CSMA/CD；现代全双工无碰撞。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-traditional",
            "text": "以太网"
          }
        ],
        "options": [
          "IP协议",
          "CSMA/CD协议",
          "PPP协议",
          "ARP协议"
        ]
      },
      {
        "id": "paper-tech-2018-s18",
        "kind": "single",
        "question": "以集线器组建的以太网上某个主机发送一个帧到此网络上的另一主机，则（　）。",
        "answer": "A",
        "explanation": "共享物理信号由所有其他站接收，只有符合目的地址过滤的站交付上层。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-extend",
            "text": "网桥与交换机"
          }
        ],
        "options": [
          "这个网络上的所有主机都会收到这个帧",
          "这个网络上的所有主机都会把这个帧去掉帧首部和尾部并把数据部分交付给网络层",
          "仅有目的主机收到此帧",
          "以上都不对"
        ]
      },
      {
        "id": "paper-tech-2018-s19",
        "kind": "single",
        "question": "下列属于面向连接的协议是（　）。",
        "answer": "C",
        "explanation": "TCP建立逻辑连接；原卷A印为P。",
        "tags": [
          {
            "deck": 7,
            "sec": "sec-ch7-src-tcp",
            "text": "TCP"
          }
        ],
        "options": [
          "P",
          "ARP",
          "TCP",
          "CSMA/CD"
        ]
      },
      {
        "id": "paper-tech-2018-s20",
        "kind": "single",
        "question": "调制解调器的主要功能是（　）。",
        "answer": "C",
        "explanation": "调制与解调实现数字信息和模拟载波之间的转换。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-modulation",
            "text": "调制"
          }
        ],
        "options": [
          "实现PPP协议",
          "串/并转换",
          "模拟信号与数字信号的转换",
          "曼彻斯特编码"
        ]
      },
      {
        "id": "paper-tech-2018-s21",
        "kind": "single",
        "question": "数据链路层通过（　）可以使丢失或出错的帧能正确到达接收方。",
        "answer": "C",
        "explanation": "ARQ通过确认与重传恢复丢失或损坏的帧。",
        "tags": [
          {
            "deck": 4,
            "sec": "sec-ch4-src-window",
            "text": "滑动窗口"
          }
        ],
        "options": [
          "流量控制",
          "FCS",
          "重传",
          "滑动窗口"
        ]
      },
      {
        "id": "paper-tech-2018-s22",
        "kind": "single",
        "question": "一个网卡的（　）地址是抄写在其ROM中的。",
        "answer": "B",
        "explanation": "传统网卡固化出厂MAC地址，实际使用地址可被配置。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-mac",
            "text": "MAC 地址"
          }
        ],
        "options": [
          "IP",
          "硬件",
          "端口",
          "域名"
        ]
      },
      {
        "id": "paper-tech-2018-s23",
        "kind": "single",
        "question": "使用ping可以测试两台主机之间（　）层的连通性。",
        "answer": "C",
        "explanation": "ping使用ICMP回显测试IP层连通性。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-services",
            "text": "IP"
          }
        ],
        "options": [
          "应用",
          "运输",
          "网络",
          "以上都对"
        ]
      },
      {
        "id": "paper-tech-2018-s24",
        "kind": "single",
        "question": "下面关于计算机网络体系模型进行分层的作用说法错误的是（　）。",
        "answer": "D",
        "explanation": "前三项均为分层优点，因此选择D。",
        "tags": [
          {
            "deck": 2,
            "sec": "sec-ch2-src-osi",
            "text": "OSI 模型"
          }
        ],
        "options": [
          "分层能促进标准化工作",
          "分层有利于实现和维护",
          "分层后灵活性好",
          "以上都不对"
        ]
      },
      {
        "id": "paper-tech-2018-s25",
        "kind": "single",
        "question": "十六进制表示的00FFE3A2B3C1可以是（　）地址。",
        "answer": "D",
        "explanation": "12个十六进制数字为48位，符合MAC地址长度。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-mac",
            "text": "MAC 地址"
          }
        ],
        "options": [
          "端口",
          "IP",
          "域名",
          "MAC"
        ]
      },
      {
        "id": "paper-tech-2018-s26",
        "kind": "single",
        "question": "能把主机域名地址解释为IP地址的协议是（　）。",
        "answer": "C",
        "explanation": "DNS查询域名对应的地址记录。",
        "tags": [
          {
            "deck": 8,
            "sec": "sec-ch8-src-dns",
            "text": "DNS"
          }
        ],
        "options": [
          "ARP",
          "RARP",
          "DNS",
          "DHCP"
        ]
      },
      {
        "id": "paper-tech-2018-s27",
        "kind": "single",
        "question": "下面关于分组交换结论正确的是（　）。",
        "answer": "D",
        "explanation": "分组交换也有虚电路，首部包含转发控制信息；电路交换先建立通路。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-switch",
            "text": "交换技术"
          }
        ],
        "options": [
          "由报文形成分组时，加上首部会影响传输效率，因此可把首部去掉",
          "为了加快分组转发，分组交换机转发分组时可不读取分组首部的信息就直接转发分组",
          "分组交换必然是无连接的",
          "电路交换必然是面向连接的"
        ]
      },
      {
        "id": "paper-tech-2018-s28",
        "kind": "single",
        "question": "使用客户服务器方式的是（　）层的协议。",
        "answer": "A",
        "explanation": "HTTP、DNS等应用协议常用客户/服务器模式。",
        "tags": [
          {
            "deck": 8,
            "sec": "sec-ch8-src-overview",
            "text": "应用层"
          }
        ],
        "options": [
          "应用",
          "网络",
          "数据链路",
          "物理"
        ]
      },
      {
        "id": "paper-tech-2018-e1",
        "kind": "essay",
        "question": "设一主机A的IP地址为IP1、MAC地址为MAC1，其ARP cache为空，主机A欲访问同一网络上的IP地址为IP2、MAC地址为MAC2的另一主机B，则主机A发起的ARP进程的作用是什么？简要描述此ARP过程。",
        "answer": "A需要获得IP2对应的MAC2。A广播ARP请求（发送方IP1/MAC1，目标IP2），B收到后单播ARP应答（IP2/MAC2），A更新缓存，随后以MAC2为目的MAC发送数据帧。",
        "explanation": "强调同网、广播请求、单播回复、缓存映射。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-arp",
            "text": "ARP"
          }
        ]
      }
    ]
  },
  {
    "id": "paper-tech-2019",
    "title": "2019～2020 学年第二学期期末试卷（计算机网络技术）",
    "source": "《计算机网络技术》19-20学年第二学期期末试卷.pdf",
    "answerSource": "原卷未提供可核实的标准答案；本站整理参考答案与解析，原卷歧义单独说明。",
    "meta": "名词解释12分 · 填空16分 · 单选30分 · 问答18分 · 应用24分",
    "sections": [
      {
        "title": "一、名词解释题",
        "short": "名词解释",
        "questionIds": [
          "paper-tech-2019-n1",
          "paper-tech-2019-n2",
          "paper-tech-2019-n3",
          "paper-tech-2019-n4"
        ]
      },
      {
        "title": "二、填空题",
        "short": "填空",
        "questionIds": [
          "paper-tech-2019-f1",
          "paper-tech-2019-f2",
          "paper-tech-2019-f3",
          "paper-tech-2019-f4",
          "paper-tech-2019-f5",
          "paper-tech-2019-f6",
          "paper-tech-2019-f7",
          "paper-tech-2019-f8"
        ]
      },
      {
        "title": "三、单项选择题",
        "short": "单选",
        "questionIds": [
          "paper-tech-2019-s1",
          "paper-tech-2019-s2",
          "paper-tech-2019-s3",
          "paper-tech-2019-s4",
          "paper-tech-2019-s5",
          "paper-tech-2019-s6",
          "paper-tech-2019-s7",
          "paper-tech-2019-s8",
          "paper-tech-2019-s9",
          "paper-tech-2019-s10",
          "paper-tech-2019-s11",
          "paper-tech-2019-s12",
          "paper-tech-2019-s13",
          "paper-tech-2019-s14",
          "paper-tech-2019-s15"
        ]
      },
      {
        "title": "四、问答题",
        "short": "问答",
        "questionIds": [
          "paper-tech-2019-e1",
          "paper-tech-2019-e2",
          "paper-tech-2019-e3"
        ]
      },
      {
        "title": "五、应用题",
        "short": "应用",
        "questionIds": [
          "paper-tech-2019-c1",
          "paper-tech-2019-c2"
        ]
      }
    ],
    "questions": [
      {
        "id": "paper-tech-2019-n1",
        "kind": "essay",
        "question": "计算机网络",
        "answer": "将地理位置不同、具有独立功能的计算机系统通过通信设备与介质互连，在协议支持下实现数据交换与资源共享。",
        "explanation": "关键是独立系统、通信、协议、共享。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-definition",
            "text": "网络概述"
          }
        ]
      },
      {
        "id": "paper-tech-2019-n2",
        "kind": "essay",
        "question": "TCP/IP",
        "answer": "Transmission Control Protocol / Internet Protocol，互联网的核心协议族，包括应用、运输、网际和网络接口层。",
        "explanation": "TCP和IP分别位于运输层和网际层；TCP/IP不仅指两个协议。",
        "tags": [
          {
            "deck": 2,
            "sec": "sec-ch2-src-tcpip",
            "text": "TCP/IP 模型"
          }
        ]
      },
      {
        "id": "paper-tech-2019-n3",
        "kind": "essay",
        "question": "LAN",
        "answer": "Local Area Network，局域网，覆盖较小地理范围的网络。",
        "explanation": "通常具有较高数据率、较低时延。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-classify",
            "text": "网络分类"
          }
        ]
      },
      {
        "id": "paper-tech-2019-n4",
        "kind": "essay",
        "question": "IP地址",
        "answer": "网际层用于标识网络接口的逻辑地址，IPv4为32位，IPv6为128位。",
        "explanation": "网络前缀与接口/主机部分支持分层寻址。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-services",
            "text": "IP"
          }
        ]
      },
      {
        "id": "paper-tech-2019-f1",
        "kind": "fill",
        "question": "信号一般有两种表示方式，其中____是一种离散的信号，而____是一种连续变化的信号。",
        "answer": "数字信号、模拟信号",
        "explanation": "数字信号取离散值，模拟信号连续变化。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-system",
            "text": "物理层与信道"
          }
        ]
      },
      {
        "id": "paper-tech-2019-f2",
        "kind": "fill",
        "question": "在同一个系统内，相邻层之间交换信息的连接点称之为____，而低层模块向高层提供功能性的支持称之为____。",
        "answer": "接口、服务｜服务访问点、服务",
        "explanation": "相邻层经接口使用服务。",
        "tags": [
          {
            "deck": 2,
            "sec": "sec-ch2-src-protocol",
            "text": "网络协议"
          }
        ]
      },
      {
        "id": "paper-tech-2019-f3",
        "kind": "fill",
        "question": "信道能够传送电磁波的有效频率范围称为该信道的____，其单位为____。",
        "answer": "带宽、Hz｜带宽、赫兹",
        "explanation": "模拟信道带宽为频率范围，单位Hz。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-capacity",
            "text": "信道容量"
          }
        ]
      },
      {
        "id": "paper-tech-2019-f4",
        "kind": "fill",
        "question": "信道的多路复用技术有四种方式：____、____、____、____。",
        "answer": "频分复用、时分复用、波分复用、码分复用｜FDM、TDM、WDM、CDM",
        "explanation": "FDM/TDM/WDM/CDM分别按频率、时间、光波长和码序列区分。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-mux",
            "text": "多路复用"
          }
        ]
      },
      {
        "id": "paper-tech-2019-f5",
        "kind": "fill",
        "question": "用于具有不同结构的网络的互连的设备是____。",
        "answer": "路由器｜网关",
        "explanation": "网络层互连通常使用路由器；旧教材涉及异构协议转换时也称网关。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-forward",
            "text": "路由与转发"
          }
        ]
      },
      {
        "id": "paper-tech-2019-f6",
        "kind": "fill",
        "question": "RSA是____密钥算法；而DES是____密钥算法。",
        "answer": "公开、对称｜非对称、对称｜公钥、私钥",
        "explanation": "RSA属于公钥体系，DES属于对称密码。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-function",
            "text": "旧教材网络管理与安全（拓展，关联网络功能）"
          }
        ]
      },
      {
        "id": "paper-tech-2019-f7",
        "kind": "fill",
        "question": "使用ping命令ping另一台主机时使用____协议。",
        "answer": "ICMP",
        "explanation": "使用ICMP回显请求与应答。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-services",
            "text": "IP"
          }
        ]
      },
      {
        "id": "paper-tech-2019-f8",
        "kind": "fill",
        "question": "组建网络时，在将计算机与100BASE-T集线器进行连接时，UTP电缆的长度不能大于____米。",
        "answer": "100",
        "explanation": "经典双绞线以太网链路通常为100m。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-media",
            "text": "传输介质"
          }
        ]
      },
      {
        "id": "paper-tech-2019-s1",
        "kind": "single",
        "question": "在以下几种传输媒体中，哪种传输速率最高（　）。",
        "answer": "C",
        "explanation": "按一般介质能力比较，光纤带宽高、适合高速传输。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-media",
            "text": "传输介质"
          }
        ],
        "options": [
          "双绞线",
          "同轴电缆",
          "光纤",
          "通信卫星"
        ]
      },
      {
        "id": "paper-tech-2019-s2",
        "kind": "single",
        "question": "管理计算机通信的规则称为（　）。",
        "answer": "A",
        "explanation": "协议规定通信双方交换信息的规则。",
        "tags": [
          {
            "deck": 2,
            "sec": "sec-ch2-src-protocol",
            "text": "网络协议"
          }
        ],
        "options": [
          "协议",
          "服务",
          "ASP",
          "ISO/OSI"
        ]
      },
      {
        "id": "paper-tech-2019-s3",
        "kind": "single",
        "question": "目前普通家庭连接因特网，以下几种方式哪种传输速率最高（　）。",
        "answer": "D",
        "explanation": "按旧教材所列选项，局域网接入通常比传统ADSL、拨号、ISDN快；实际取决于接入配置。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-lan",
            "text": "局域网"
          }
        ],
        "options": [
          "ADSL",
          "调制解调器",
          "ISDN",
          "局域网"
        ]
      },
      {
        "id": "paper-tech-2019-s4",
        "kind": "single",
        "question": "集线器是工作在（　）的设备。",
        "answer": "A",
        "explanation": "集线器是物理层多端口中继器。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-extend",
            "text": "网桥与交换机"
          }
        ],
        "options": [
          "物理层",
          "链路层",
          "网络层",
          "运输层"
        ]
      },
      {
        "id": "paper-tech-2019-s5",
        "kind": "essay",
        "question": "在下面的域名中，哪两个域名的子域是相同的（　）。<ol type=\"A\"><li>mail.yale.edu.us和www.wisc.edu.cn</li><li>www.yale.com.jp和www.wisc.edu.us</li><li>mail.mit.gov.us和www.mit.edu.us</li><li>mail.mit.com.cn和www.wisc.edu.cn</li></ol>",
        "answer": "原题未定义“子域”的比较层级。A的末级域不同，B也不同；C共享.us且均含mit但完整子域不同；D共享.cn但二级域分别为com.cn与edu.cn。没有唯一可确定选项，应按老师对“子域”的具体定义判断。",
        "explanation": "保留原题全部选项；因原卷无答案且表述含混，改为自评，不给出未经证实的唯一答案。",
        "tags": [
          {
            "deck": 8,
            "sec": "sec-ch8-src-dns",
            "text": "DNS"
          }
        ]
      },
      {
        "id": "paper-tech-2019-s6",
        "kind": "single",
        "question": "下面哪个协议运行在网络层（　）。",
        "answer": "D",
        "explanation": "IP位于网络层。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-services",
            "text": "IP"
          }
        ],
        "options": [
          "HTTP",
          "SMTP",
          "TCP",
          "IP"
        ]
      },
      {
        "id": "paper-tech-2019-s7",
        "kind": "single",
        "question": "指出下面的IP地址中，哪个是C类地址（　）。",
        "answer": "B",
        "explanation": "193位于192～223。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-services",
            "text": "IP"
          }
        ],
        "options": [
          "127.19.0.23",
          "193.0.25.37",
          "225.21.0.11",
          "170.23.0.1"
        ]
      },
      {
        "id": "paper-tech-2019-s8",
        "kind": "single",
        "question": "100Base-T使用（　）作为传输媒体。",
        "answer": "C",
        "explanation": "T表示双绞线。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-traditional",
            "text": "以太网"
          }
        ],
        "options": [
          "同轴电缆",
          "光纤",
          "双绞线",
          "红外线"
        ]
      },
      {
        "id": "paper-tech-2019-s9",
        "kind": "single",
        "question": "IP协议是无连接的，其信息传输方式是（　）。",
        "answer": "A",
        "explanation": "IP提供尽最大努力的数据报服务。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-services",
            "text": "IP"
          }
        ],
        "options": [
          "数据报",
          "点对点",
          "广播",
          "虚电路"
        ]
      },
      {
        "id": "paper-tech-2019-s10",
        "kind": "single",
        "question": "发送电子邮件时使用（　）协议。",
        "answer": "A",
        "explanation": "SMTP负责发送，POP3用于邮件获取。",
        "tags": [
          {
            "deck": 8,
            "sec": "sec-ch8-src-message",
            "text": "应用层"
          }
        ],
        "options": [
          "SMTP",
          "POP3",
          "SNMP",
          "EMAIL"
        ]
      },
      {
        "id": "paper-tech-2019-s11",
        "kind": "single",
        "question": "网络管理的基本功能不包括（　）。",
        "answer": "D",
        "explanation": "FCAPS包括故障、配置、计费、性能、安全。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-function",
            "text": "旧教材网络管理与安全（拓展，关联网络功能）"
          }
        ],
        "options": [
          "故障管理",
          "性能管理",
          "配置管理",
          "资产管理"
        ]
      },
      {
        "id": "paper-tech-2019-s12",
        "kind": "single",
        "question": "用来检查到一台主机的网络层是否连通命令是（　）。",
        "answer": "C",
        "explanation": "ping通过ICMP回显测试连通。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-services",
            "text": "IP"
          }
        ],
        "options": [
          "IPCONFIG",
          "TRACERT",
          "PING",
          "TELNET"
        ]
      },
      {
        "id": "paper-tech-2019-s13",
        "kind": "single",
        "question": "下列描述错误的是（　）。",
        "answer": "D",
        "explanation": "FTP控制端口21，传统主动模式数据端口20。",
        "tags": [
          {
            "deck": 8,
            "sec": "sec-ch8-src-overview",
            "text": "应用层"
          }
        ],
        "options": [
          "SMTP协议的服务端口为25",
          "Telnet协议的服务端口为23",
          "HTTP协议的服务端口为80",
          "FTP协议的服务端口为31"
        ]
      },
      {
        "id": "paper-tech-2019-s14",
        "kind": "single",
        "question": "防火墙系统采用主要技术是（　）。",
        "answer": "B",
        "explanation": "防火墙按规则过滤或代理网络流量。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-function",
            "text": "旧教材网络管理与安全（拓展，关联网络功能）"
          }
        ],
        "options": [
          "对通过的数据包进行加密",
          "对通过的数据包进行过滤",
          "对通过的数据包进行正确性检测",
          "对通过的数据包进行完整性检测"
        ]
      },
      {
        "id": "paper-tech-2019-s15",
        "kind": "single",
        "question": "网络层的主要目的是（　）。",
        "answer": "C",
        "explanation": "网络层支持跨网络传送，IP不保证可靠。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-forward",
            "text": "路由与转发"
          }
        ],
        "options": [
          "在邻接节点间进行数据包传输",
          "在邻接节点间进行数据包可靠传输",
          "在任意节点间进行数据包传输",
          "在任意节点间进行数据包可靠传输"
        ]
      },
      {
        "id": "paper-tech-2019-e1",
        "kind": "essay",
        "question": "试简述TCP协议在数据传输过程中收发双方是如何保证数据包的可靠性的。",
        "answer": "发送端对字节编号并保存未确认数据；接收端校验报文，按序重组并发送累计确认，必要时重复确认或SACK；发送端超时重传或快重传，接收端消除重复。流量控制避免接收缓存溢出。",
        "explanation": "校验和、序号、确认、重传、按序交付为核心。",
        "tags": [
          {
            "deck": 7,
            "sec": "sec-ch7-src-tcp",
            "text": "TCP"
          }
        ]
      },
      {
        "id": "paper-tech-2019-e2",
        "kind": "essay",
        "question": "网络接口卡的基本功能有哪些？",
        "answer": "连接主机与传输介质；实现物理信号收发、串并转换、编码解码；实现MAC寻址、帧封装与识别、FCS检查及介质访问控制；进行缓冲及与主机交换数据。",
        "explanation": "网卡主要涉及物理层和数据链路层。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-mac",
            "text": "MAC 地址"
          }
        ]
      },
      {
        "id": "paper-tech-2019-e3",
        "kind": "essay",
        "question": "域名系统的主要功能是什么？简单叙述使用浏览器访问站点www.guet.edu.cn的过程中DNS的域名解析过程。（www.guet.edu.cn的IP地址为202.101.208.10，默认DNS地址202.101.208.3）",
        "answer": "DNS提供域名到IP地址等记录的分布式查询。客户端先查本地缓存，未命中向202.101.208.3发查询，递归服务器查缓存或向根、顶级域、权威服务器迭代查询，返回202.101.208.10；客户端再发起Web连接。",
        "explanation": "区分本机查询与递归服务器的迭代查询。",
        "tags": [
          {
            "deck": 8,
            "sec": "sec-ch8-src-dns",
            "text": "DNS"
          }
        ]
      },
      {
        "id": "paper-tech-2019-c1",
        "kind": "essay",
        "question": "100个站分布在4km长的总线上。协议采用CSMA/CD。总线速率为5Mb/s，帧平均长度为1000bit。试估算每个站每秒钟发送的平均帧数的最大值。传播时延为5us/km。",
        "answer": "<p>帧发送时间1000/(5×10⁶)=200 μs；最大单程传播时延4×5=20 μs。若采用教材的争用期2τ作为每帧附加时间的估算模型，每帧约240 μs，总约4167帧/s，均分100站约41.7帧/s/站。</p><p>若只求不考虑任何争用开销的理论上界，则为5000/100=50帧/s/站。真实CSMA/CD吞吐取决于负载、冲突与退避，原题未规定争用模型。</p>",
        "explanation": "写出发送时延、传播时延、争用开销假设与均分过程。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-csma",
            "text": "CSMA"
          }
        ]
      },
      {
        "id": "paper-tech-2019-c2",
        "kind": "essay",
        "question": "<p>如下图，3个子网用两个路由器互连起来。各子网的子网掩码已给出，部分主机和路由器的IP地址配置按下图所示。（1）配置主机H1的IP地址相关信息时，其“默认网关”指的是图中的哪个接口的IP？此接口可使用的IP地址的范围是什么？（2）图中的各接口的IP地址有无错误之处？若有，请指出并说明理由，然后给出正确配置的方法。</p><figure class=\"fig\"><svg viewBox=\"0 0 680 380\" role=\"img\" aria-label=\"三个子网、两个路由器与原卷 IP 配置\" style=\"width:100%;height:auto\"><line x1=\"35\" y1=\"80\" x2=\"420\" y2=\"80\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"120\" y1=\"193\" x2=\"650\" y2=\"193\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"65\" y1=\"300\" x2=\"650\" y2=\"300\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"80\" y1=\"50\" x2=\"80\" y2=\"80\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"56\" y=\"20\" width=\"48\" height=\"30\" rx=\"5\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"80\" y=\"40\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">H1</text><text x=\"80\" y=\"13\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">128.30.33.1</text><line x1=\"60\" y1=\"80\" x2=\"60\" y2=\"111\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"36\" y=\"111\" width=\"48\" height=\"30\" rx=\"5\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"60\" y=\"131\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">H2</text><text x=\"130\" y=\"128\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">128.30.33.12</text><line x1=\"240\" y1=\"80\" x2=\"240\" y2=\"121\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"216\" y=\"121\" width=\"48\" height=\"30\" rx=\"5\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"240\" y=\"141\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">R1</text><line x1=\"240\" y1=\"151\" x2=\"240\" y2=\"193\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"255\" y=\"103\" font-size=\"11\" text-anchor=\"middle\" fill=\"var(--ink)\">0</text><text x=\"255\" y=\"171\" font-size=\"11\" text-anchor=\"middle\" fill=\"var(--ink)\">1</text><text x=\"190\" y=\"176\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">128.30.33.129</text><line x1=\"162\" y1=\"193\" x2=\"162\" y2=\"231\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"138\" y=\"231\" width=\"48\" height=\"30\" rx=\"5\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"162\" y=\"251\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">R2</text><line x1=\"162\" y1=\"261\" x2=\"162\" y2=\"300\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"148\" y=\"216\" font-size=\"11\" text-anchor=\"middle\" fill=\"var(--ink)\">0</text><text x=\"223\" y=\"226\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">128.30.36.1</text><text x=\"148\" y=\"280\" font-size=\"11\" text-anchor=\"middle\" fill=\"var(--ink)\">1</text><text x=\"224\" y=\"284\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">128.30.36.254</text><line x1=\"400\" y1=\"193\" x2=\"400\" y2=\"218\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"376\" y=\"218\" width=\"48\" height=\"30\" rx=\"5\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"400\" y=\"238\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">H3</text><text x=\"400\" y=\"260\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">128.30.33.128</text><line x1=\"560\" y1=\"193\" x2=\"560\" y2=\"218\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"536\" y=\"218\" width=\"48\" height=\"30\" rx=\"5\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"560\" y=\"238\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">H4</text><text x=\"560\" y=\"260\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">128.30.33.130</text><line x1=\"95\" y1=\"300\" x2=\"95\" y2=\"326\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"71\" y=\"326\" width=\"48\" height=\"30\" rx=\"5\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"95\" y=\"346\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">H6</text><text x=\"95\" y=\"369\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">128.30.36.12</text><line x1=\"335\" y1=\"300\" x2=\"335\" y2=\"326\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"311\" y=\"326\" width=\"48\" height=\"30\" rx=\"5\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"335\" y=\"346\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">H5</text><text x=\"335\" y=\"369\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">128.30.36.12</text><text x=\"498\" y=\"66\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">子网1：255.255.255.128</text><text x=\"500\" y=\"180\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">子网2：255.255.255.128</text><text x=\"502\" y=\"289\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">子网3：255.255.255.0</text></svg><p class=\"fig-cap\">三个子网、两个路由器与原卷 IP 配置（按原卷重绘）</p></figure>",
        "answer": "<p>① 默认网关为R1接口0；子网1为128.30.33.0/25，可用128.30.33.1～126，须排除已用的.1、.12等地址，例如.2。</p><p>② R2接口0的128.30.36.1不属于子网2，应改为128.30.33.131～254中未使用的地址，例如.131；H3的128.30.33.128是子网2网络地址，改为未用的.132；H5、H6均为128.30.36.12，存在重复，保留一台并将另一台改为128.30.36.13。R1接口1的.129、H4的.130及R2接口1的128.30.36.254合法。</p>",
        "explanation": "掩码/25的两段地址范围、网络地址不能分配、同子网地址唯一。图中IP原本省略点号，按IPv4规范恢复。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-subnet",
            "text": "子网划分"
          }
        ]
      }
    ]
  },
  {
    "id": "paper-2020",
    "title": "2020～2021 学年第一学期期末试卷",
    "source": "《计算机网络》2020-2021学年第一学期期末试卷.pdf；与合肥工业大学同名版本题目相同。",
    "answerSource": "原卷未提供可核实的标准答案；本站整理参考答案与解析，原卷歧义单独说明。",
    "meta": "原卷选择题标注24分但实际15题；保留全部题目，不擅改分值。",
    "sections": [
      {
        "title": "一、判断题",
        "short": "判断",
        "questionIds": [
          "paper-2020-j1",
          "paper-2020-j2",
          "paper-2020-j3",
          "paper-2020-j4",
          "paper-2020-j5"
        ]
      },
      {
        "title": "二、填空题",
        "short": "填空",
        "questionIds": [
          "paper-2020-f1",
          "paper-2020-f2",
          "paper-2020-f3",
          "paper-2020-f4",
          "paper-2020-f5",
          "paper-2020-f6",
          "paper-2020-f7",
          "paper-2020-f8",
          "paper-2020-f9"
        ]
      },
      {
        "title": "三、单项选择题",
        "short": "单选",
        "questionIds": [
          "paper-2020-s1",
          "paper-2020-s2",
          "paper-2020-s3",
          "paper-2020-s4",
          "paper-2020-s5",
          "paper-2020-s6",
          "paper-2020-s7",
          "paper-2020-s8",
          "paper-2020-s9",
          "paper-2020-s10",
          "paper-2020-s11",
          "paper-2020-s12",
          "paper-2020-s13",
          "paper-2020-s14",
          "paper-2020-s15"
        ]
      },
      {
        "title": "四、简答题",
        "short": "简答",
        "questionIds": [
          "paper-2020-e1",
          "paper-2020-e2",
          "paper-2020-e3",
          "paper-2020-e4",
          "paper-2020-e5"
        ]
      },
      {
        "title": "五、解答题",
        "short": "解答",
        "questionIds": [
          "paper-2020-c1",
          "paper-2020-c2"
        ]
      }
    ],
    "questions": [
      {
        "id": "paper-2020-j1",
        "kind": "judge",
        "question": "多点共享技术是指将一条物理信道分割成多条逻辑信道，使多个用户信息在同一信道上同时传输的技术。",
        "answer": "错",
        "explanation": "该描述更准确地属于多路复用；多点接入是多站共享传输介质。原题术语有旧教材差异。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-mux",
            "text": "多路复用"
          }
        ],
        "options": [
          "对",
          "错"
        ]
      },
      {
        "id": "paper-2020-j2",
        "kind": "judge",
        "question": "10Mb/s以太网又称快速以太网。",
        "answer": "错",
        "explanation": "快速以太网是100 Mb/s；10 Mb/s 是传统以太网。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-traditional",
            "text": "以太网"
          }
        ],
        "options": [
          "对",
          "错"
        ]
      },
      {
        "id": "paper-2020-j3",
        "kind": "judge",
        "question": "全世界的网卡都是统一编址的，而网卡的卡号就是主机的IP地址。",
        "answer": "错",
        "explanation": "网卡的硬件地址是 MAC 地址，不是 IP 地址。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-mac",
            "text": "MAC 地址"
          }
        ],
        "options": [
          "对",
          "错"
        ]
      },
      {
        "id": "paper-2020-j4",
        "kind": "judge",
        "question": "IP地址148.250.168.1属于C类地址。",
        "answer": "错",
        "explanation": "首字节148属于128～191，为B类。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-services",
            "text": "IP"
          }
        ],
        "options": [
          "对",
          "错"
        ]
      },
      {
        "id": "paper-2020-j5",
        "kind": "judge",
        "question": "TCP协议是采用三次握手的方式来建立和撤销连接的。",
        "answer": "错",
        "explanation": "建立通常三次握手，释放通常四次挥手，也可合并报文。",
        "tags": [
          {
            "deck": 7,
            "sec": "sec-ch7-src-connect",
            "text": "TCP 连接"
          }
        ],
        "options": [
          "对",
          "错"
        ]
      },
      {
        "id": "paper-2020-f1",
        "kind": "fill",
        "question": "从计算机网络系统组成的角度看，计算机网络可以分为____子网和____子网。",
        "answer": "资源、通信｜通信、资源",
        "explanation": "资源子网负责资源共享和处理，通信子网负责传输交换。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-definition",
            "text": "网络概述"
          }
        ]
      },
      {
        "id": "paper-2020-f2",
        "kind": "fill",
        "question": "C类地址的缺省子网掩码是____。",
        "answer": "255.255.255.0｜/24",
        "explanation": "C类默认24位网络号。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-subnet",
            "text": "子网划分"
          }
        ]
      },
      {
        "id": "paper-2020-f3",
        "kind": "fill",
        "question": "在数据通信中，将数字信号变换为模拟信号的过程称为____。",
        "answer": "调制",
        "explanation": "调制将数字信息映射到载波参数。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-modulation",
            "text": "调制"
          }
        ]
      },
      {
        "id": "paper-2020-f4",
        "kind": "fill",
        "question": "ISO建议网络管理应包含以下基本功能：故障管理、计费管理、配置管理、____和____。",
        "answer": "性能管理、安全管理｜安全管理、性能管理",
        "explanation": "五大功能为FCAPS。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-function",
            "text": "旧教材网络管理与安全（拓展，关联网络功能）"
          }
        ]
      },
      {
        "id": "paper-2020-f5",
        "kind": "fill",
        "question": "电子邮件需要依靠____协议，该协议的主要任务是负责服务器之间的邮件传送。",
        "answer": "SMTP",
        "explanation": "SMTP负责邮件发送与服务器间传输。",
        "tags": [
          {
            "deck": 8,
            "sec": "sec-ch8-src-message",
            "text": "应用层"
          }
        ]
      },
      {
        "id": "paper-2020-f6",
        "kind": "fill",
        "question": "分组交换方式中，通信子网向端系统提供____和____两类不同性质的网络服务，其中____是无连接的网络服务。",
        "answer": "数据报、虚电路、数据报｜虚电路、数据报、数据报",
        "explanation": "数据报不预先建立逻辑连接。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-switch",
            "text": "交换技术"
          }
        ]
      },
      {
        "id": "paper-2020-f7",
        "kind": "fill",
        "question": "由于各种网络的最大传输单元不同，用路由器互联时可能需要对数据包进行分段和____。",
        "answer": "重组",
        "explanation": "IPv4在允许分片时可由路由器分片，通常由最终目的主机重组。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-services",
            "text": "IP"
          }
        ]
      },
      {
        "id": "paper-2020-f8",
        "kind": "fill",
        "question": "内部网关协议主要有____和____两种。",
        "answer": "RIP、OSPF｜OSPF、RIP",
        "explanation": "传统教材列举RIP和OSPF，另有IS-IS等IGP。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-forward",
            "text": "路由与转发"
          }
        ]
      },
      {
        "id": "paper-2020-f9",
        "kind": "fill",
        "question": "目前最常用的多路复用可分为____、____和波分多路复用几种。",
        "answer": "频分复用、时分复用｜时分复用、频分复用｜FDM、TDM",
        "explanation": "FDM分频带，TDM分时隙，WDM分波长。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-mux",
            "text": "多路复用"
          }
        ]
      },
      {
        "id": "paper-2020-s1",
        "kind": "single",
        "question": "若一个信道上传输的信号码元仅可取四种离散值，则该信道的数据传输率S(比特率)与信号传输率B(波特率)的关系是(　)。",
        "answer": "B",
        "explanation": "每码元携带log₂4=2 bit。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-capacity",
            "text": "信道容量"
          }
        ],
        "options": [
          "S=B",
          "S=2B",
          "S=B/2",
          "S=1/B"
        ]
      },
      {
        "id": "paper-2020-s2",
        "kind": "single",
        "question": "IEEE802的标准系列的以太网络中，(　)标准规定了网络所采用的组网拓扑结构通常以总线型为主要形式。",
        "answer": "C",
        "explanation": "IEEE 802.3定义以太网，经典共享以太网采用逻辑总线。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-traditional",
            "text": "以太网"
          }
        ],
        "options": [
          "802.1",
          "802.2",
          "802.3",
          "802.5"
        ]
      },
      {
        "id": "paper-2020-s3",
        "kind": "single",
        "question": "Internet是一个建立在(　)协议上的国际互联网络，它是以各个子网以网状结构互联而成。",
        "answer": "A",
        "explanation": "互联网建立在TCP/IP协议族基础上。",
        "tags": [
          {
            "deck": 2,
            "sec": "sec-ch2-src-tcpip",
            "text": "TCP/IP 模型"
          }
        ],
        "options": [
          "TCP/IP",
          "HTTP",
          "OSI/RM",
          "FTP"
        ]
      },
      {
        "id": "paper-2020-s4",
        "kind": "single",
        "question": "局域网中，媒体访问控制功能属于(　)。",
        "answer": "A",
        "explanation": "MAC即媒体访问控制。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-mac",
            "text": "MAC 地址"
          }
        ],
        "options": [
          "MAC子层",
          "LLC子层",
          "物理层",
          "高层"
        ]
      },
      {
        "id": "paper-2020-s5",
        "kind": "single",
        "question": "为了保证以太网能正常的工作，以太网帧要求有(　)字节的最小长度。",
        "answer": "C",
        "explanation": "以太网帧最小64字节，不含前导码与帧开始定界符。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-traditional",
            "text": "以太网"
          }
        ],
        "options": [
          "1518",
          "72",
          "64",
          "46"
        ]
      },
      {
        "id": "paper-2020-s6",
        "kind": "single",
        "question": "TCP协议属于TCP/IP模型的哪一层(　)。",
        "answer": "C",
        "explanation": "TCP提供进程间可靠字节流。",
        "tags": [
          {
            "deck": 7,
            "sec": "sec-ch7-src-overview",
            "text": "运输层"
          }
        ],
        "options": [
          "网络接口层",
          "网络层",
          "传输层",
          "应用层"
        ]
      },
      {
        "id": "paper-2020-s7",
        "kind": "single",
        "question": "IP地址202.12.166.25属于(　)IP地址。",
        "answer": "D",
        "explanation": "202在192～223之间。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-services",
            "text": "IP"
          }
        ],
        "options": [
          "特殊",
          "A类",
          "B类",
          "C类"
        ]
      },
      {
        "id": "paper-2020-s8",
        "kind": "single",
        "question": "超文本传输协议HTTP是(　)上的协议。",
        "answer": "C",
        "explanation": "HTTP属于应用层。",
        "tags": [
          {
            "deck": 8,
            "sec": "sec-ch8-src-http",
            "text": "应用层"
          }
        ],
        "options": [
          "网络层",
          "运输层",
          "应用层",
          "物理层"
        ]
      },
      {
        "id": "paper-2020-s9",
        "kind": "single",
        "question": "以下哪一种协议用于规定IP地址到硬件地址的转换(　)。",
        "answer": "A",
        "explanation": "ARP把本链路IPv4地址解析为MAC地址。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-arp",
            "text": "ARP"
          }
        ],
        "options": [
          "ARP",
          "RARP",
          "PPP",
          "SLIP"
        ]
      },
      {
        "id": "paper-2020-s10",
        "kind": "single",
        "question": "ATM信元及信头的字节数分别为(　)。",
        "answer": "D",
        "explanation": "ATM信元53字节，首部5字节。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-switch",
            "text": "交换技术"
          }
        ],
        "options": [
          "5，53",
          "53，48",
          "53，3",
          "53，5"
        ]
      },
      {
        "id": "paper-2020-s11",
        "kind": "single",
        "question": "若两台主机在同一子网中，则两台主机的IP地址分别与它们的子网掩码相“与”的结果一定(　)。",
        "answer": "C",
        "explanation": "按位与得到网络地址；同一子网网络地址相同。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-subnet",
            "text": "子网划分"
          }
        ],
        "options": [
          "为全0",
          "为全1",
          "相同",
          "不同"
        ]
      },
      {
        "id": "paper-2020-s12",
        "kind": "single",
        "question": "OSI/RM参考模型的七层协议中低三层是(　)。",
        "answer": "C",
        "explanation": "由低到高前三层是物理、链路、网络。",
        "tags": [
          {
            "deck": 2,
            "sec": "sec-ch2-src-osi",
            "text": "OSI 模型"
          }
        ],
        "options": [
          "会话层、总线层、网络层",
          "物理层、网络层、传输层",
          "物理层、数据链路层、网络层",
          "逻辑层、物理层、会话层"
        ]
      },
      {
        "id": "paper-2020-s13",
        "kind": "single",
        "question": "具有冲突检测的载波侦听多路访问技术，只适用于(　)网络拓扑结构。",
        "answer": "C",
        "explanation": "按传统教材指逻辑总线共享介质，也包括集线器构成的物理星型、逻辑总线。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-csma",
            "text": "CSMA"
          }
        ],
        "options": [
          "令牌总线型",
          "环型",
          "总线型",
          "网型"
        ]
      },
      {
        "id": "paper-2020-s14",
        "kind": "single",
        "question": "IPv4地址的位数为(　)位二进制数字。",
        "answer": "A",
        "explanation": "IPv4为32位，IPv6为128位。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-services",
            "text": "IP"
          }
        ],
        "options": [
          "32",
          "48",
          "128",
          "64"
        ]
      },
      {
        "id": "paper-2020-s15",
        "kind": "single",
        "question": "在Internet中能够提供任意两台计算机之间传输文件的协议是(　)。",
        "answer": "B",
        "explanation": "FTP用于文件传输，前提是有对应服务器及访问权限。",
        "tags": [
          {
            "deck": 8,
            "sec": "sec-ch8-src-overview",
            "text": "应用层"
          }
        ],
        "options": [
          "WWW",
          "FTP",
          "Telnet",
          "SMTP"
        ]
      },
      {
        "id": "paper-2020-e1",
        "kind": "essay",
        "question": "简述计算机网络的功能及其拓扑分类。",
        "answer": "功能：数据通信、资源共享、分布式处理、提高可靠性等。拓扑：总线型、星型、环型、树型、网状型。",
        "explanation": "功能与拓扑分别列举，并区分物理拓扑与逻辑拓扑。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-topology",
            "text": "拓扑结构"
          }
        ]
      },
      {
        "id": "paper-2020-e2",
        "kind": "essay",
        "question": "简述地址解析的基本含义及地址解析的基本方法。",
        "answer": "地址解析是将网络层逻辑地址映射到链路层地址；可通过静态配置或动态查询。IPv4 ARP先查缓存，未命中则广播请求，目标单播应答后缓存映射。",
        "explanation": "跨网时ARP解析下一跳而非远端主机。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-arp",
            "text": "ARP"
          }
        ]
      },
      {
        "id": "paper-2020-e3",
        "kind": "essay",
        "question": "简述B/S模式及其特点。",
        "answer": "Browser/Server模式：客户端通过浏览器访问服务器，服务器处理请求并返回资源。客户端部署简单、跨平台、维护集中，服务端负载和网络可用性较重要。",
        "explanation": "与C/S相比通常无需专用客户端。",
        "tags": [
          {
            "deck": 8,
            "sec": "sec-ch8-src-http",
            "text": "应用层"
          }
        ]
      },
      {
        "id": "paper-2020-e4",
        "kind": "essay",
        "question": "简述CSMA/CD发送方的工作原理。",
        "answer": "先听后发，边听边发；检测到碰撞后停止正常发送、发送强化碰撞信号并按二进制指数退避重试。信道忙则等待，超过重试次数上限报告失败。",
        "explanation": "适用于传统半双工共享以太网。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-csma",
            "text": "CSMA"
          }
        ]
      },
      {
        "id": "paper-2020-e5",
        "kind": "essay",
        "question": "OSI/RM中传输层的具体功能是什么？传输层与网络层所研究问题的角度有何不同？",
        "answer": "运输层提供端到端进程通信、复用分用、按协议提供连接管理、可靠传输和流量控制等；网络层研究主机之间跨网络寻址、路由选择和分组转发。",
        "explanation": "运输层面向进程，网络层面向主机/接口。",
        "tags": [
          {
            "deck": 7,
            "sec": "sec-ch7-src-overview",
            "text": "运输层"
          }
        ]
      },
      {
        "id": "paper-2020-c1",
        "kind": "essay",
        "question": "<p>写出路由信息协议的工作原理，并观察下表，在表中填入R2、R3、R4三个路由器的距离向量表。</p><figure class=\"fig\"><svg viewBox=\"0 0 680 146\" role=\"img\" aria-label=\"R1 至 R5 及 N10 至 N60 的网络拓扑\" style=\"width:100%;height:auto\"><line x1=\"42\" y1=\"61\" x2=\"638\" y2=\"61\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"18\" y=\"46\" width=\"48\" height=\"30\" rx=\"5\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"42\" y=\"66\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">R1</text><rect x=\"167\" y=\"46\" width=\"48\" height=\"30\" rx=\"5\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"191\" y=\"66\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">R2</text><rect x=\"316\" y=\"46\" width=\"48\" height=\"30\" rx=\"5\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"340\" y=\"66\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">R3</text><rect x=\"465\" y=\"46\" width=\"48\" height=\"30\" rx=\"5\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"489\" y=\"66\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">R4</text><rect x=\"614\" y=\"46\" width=\"48\" height=\"30\" rx=\"5\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"638\" y=\"66\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">R5</text><ellipse cx=\"116.5\" cy=\"61\" rx=\"25\" ry=\"16\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\"/><text x=\"116.5\" y=\"65\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">N20</text><ellipse cx=\"265.5\" cy=\"61\" rx=\"25\" ry=\"16\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\"/><text x=\"265.5\" y=\"65\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">N30</text><ellipse cx=\"414.5\" cy=\"61\" rx=\"25\" ry=\"16\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\"/><text x=\"414.5\" y=\"65\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">N40</text><ellipse cx=\"563.5\" cy=\"61\" rx=\"25\" ry=\"16\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\"/><text x=\"563.5\" y=\"65\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">N50</text><line x1=\"42\" y1=\"76\" x2=\"42\" y2=\"112\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"638\" y1=\"76\" x2=\"638\" y2=\"112\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><ellipse cx=\"42\" cy=\"112\" rx=\"25\" ry=\"16\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\"/><text x=\"42\" y=\"116\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">N10</text><ellipse cx=\"638\" cy=\"112\" rx=\"25\" ry=\"16\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\"/><text x=\"638\" y=\"116\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">N60</text></svg><p class=\"fig-cap\">R1 至 R5 及 N10 至 N60 的网络拓扑（按原卷重绘）</p></figure><p><strong>R2 的距离向量表</strong></p><table class=\"tbl\"><thead><tr><th>网络</th><th>下一跳</th><th>距离</th></tr></thead><tbody><tr><td>N10</td><td>R1</td><td>____</td></tr><tr><td>N20</td><td>直达</td><td>____</td></tr><tr><td>N30</td><td>直达</td><td>____</td></tr><tr><td>N40</td><td>R3</td><td>____</td></tr><tr><td>N50</td><td>R3</td><td>____</td></tr><tr><td>N60</td><td>R3</td><td>____</td></tr></tbody></table><p><strong>R3 的距离向量表</strong></p><table class=\"tbl\"><thead><tr><th>网络</th><th>下一跳</th><th>距离</th></tr></thead><tbody><tr><td>N10</td><td>R2</td><td>____</td></tr><tr><td>N20</td><td>R2</td><td>____</td></tr><tr><td>N30</td><td>直达</td><td>____</td></tr><tr><td>N40</td><td>直达</td><td>____</td></tr><tr><td>N50</td><td>R4</td><td>____</td></tr><tr><td>N60</td><td>R4</td><td>____</td></tr></tbody></table><p><strong>R4 的距离向量表</strong></p><table class=\"tbl\"><thead><tr><th>网络</th><th>下一跳</th><th>距离</th></tr></thead><tbody><tr><td>N10</td><td>R3</td><td>____</td></tr><tr><td>N20</td><td>R3</td><td>____</td></tr><tr><td>N30</td><td>R3</td><td>____</td></tr><tr><td>N40</td><td>直达</td><td>____</td></tr><tr><td>N50</td><td>直达</td><td>____</td></tr><tr><td>N60</td><td>R5</td><td>____</td></tr></tbody></table>",
        "answer": "<p>RIP采用距离向量算法，周期性向相邻路由器通告路由信息；收到后将距离加1，按下一跳是否相同及新路径距离比较更新路由，16表示不可达。按直连网络距离为1的教学约定：</p><p><strong>R2 的距离向量表</strong></p><table class=\"tbl\"><thead><tr><th>网络</th><th>下一跳</th><th>距离</th></tr></thead><tbody><tr><td>N10</td><td>R1</td><td>2</td></tr><tr><td>N20</td><td>直达</td><td>1</td></tr><tr><td>N30</td><td>直达</td><td>1</td></tr><tr><td>N40</td><td>R3</td><td>2</td></tr><tr><td>N50</td><td>R3</td><td>3</td></tr><tr><td>N60</td><td>R3</td><td>4</td></tr></tbody></table><p><strong>R3 的距离向量表</strong></p><table class=\"tbl\"><thead><tr><th>网络</th><th>下一跳</th><th>距离</th></tr></thead><tbody><tr><td>N10</td><td>R2</td><td>3</td></tr><tr><td>N20</td><td>R2</td><td>2</td></tr><tr><td>N30</td><td>直达</td><td>1</td></tr><tr><td>N40</td><td>直达</td><td>1</td></tr><tr><td>N50</td><td>R4</td><td>2</td></tr><tr><td>N60</td><td>R4</td><td>3</td></tr></tbody></table><p><strong>R4 的距离向量表</strong></p><table class=\"tbl\"><thead><tr><th>网络</th><th>下一跳</th><th>距离</th></tr></thead><tbody><tr><td>N10</td><td>R3</td><td>4</td></tr><tr><td>N20</td><td>R3</td><td>3</td></tr><tr><td>N30</td><td>R3</td><td>2</td></tr><tr><td>N40</td><td>直达</td><td>1</td></tr><tr><td>N50</td><td>直达</td><td>1</td></tr><tr><td>N60</td><td>R5</td><td>2</td></tr></tbody></table>",
        "explanation": "原图直连网络 N20/N30 等计1，跨越每个路由器增加1；若教材以直连0为起点，所有距离整体减1。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-forward",
            "text": "路由与转发"
          }
        ]
      },
      {
        "id": "paper-2020-c2",
        "kind": "essay",
        "question": "将一个拥有256台主机，网络号为202.12.167的C类网络分成4个主机数量相同的子网。（1）写出子网掩码。（2）指出每个子网中IP地址的范围。",
        "answer": "<p>借2位，/26，255.255.255.192。原题256台主机实为256个地址，每个子网可用62台，不能容纳256台实际主机。</p><table class=\"tbl\"><thead><tr><th>子网</th><th>地址范围</th><th>可用主机</th></tr></thead><tbody><tr><td>202.12.167.0/26</td><td>0～63</td><td>1～62</td></tr><tr><td>202.12.167.64/26</td><td>64～127</td><td>65～126</td></tr><tr><td>202.12.167.128/26</td><td>128～191</td><td>129～190</td></tr><tr><td>202.12.167.192/26</td><td>192～255</td><td>193～254</td></tr></tbody></table>",
        "explanation": "子网大小64，网络地址与广播地址不能分配给普通主机。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-subnet",
            "text": "子网划分"
          }
        ]
      }
    ]
  },
  {
    "id": "paper-tech-2022",
    "title": "2022～2023 学年第一学期期末试卷（计算机网络技术）",
    "source": "《计算机网络技术》2022-2023学年第一学期期末试卷.pdf；与同学年《计算机网络》为不同课程试卷。",
    "answerSource": "原卷未提供可核实的标准答案；本站整理参考答案与解析，原卷歧义单独说明。",
    "meta": "选择22分 · 填空20分 · 名词解释12分 · 简答21分 · 应用25分",
    "sections": [
      {
        "title": "一、选择题",
        "short": "单选",
        "questionIds": [
          "paper-tech-2022-s1",
          "paper-tech-2022-s2",
          "paper-tech-2022-s3",
          "paper-tech-2022-s4",
          "paper-tech-2022-s5",
          "paper-tech-2022-s6",
          "paper-tech-2022-s7",
          "paper-tech-2022-s8",
          "paper-tech-2022-s9",
          "paper-tech-2022-s10",
          "paper-tech-2022-s11"
        ]
      },
      {
        "title": "二、填空题",
        "short": "填空",
        "questionIds": [
          "paper-tech-2022-f1",
          "paper-tech-2022-f2",
          "paper-tech-2022-f3",
          "paper-tech-2022-f4",
          "paper-tech-2022-f5",
          "paper-tech-2022-f6",
          "paper-tech-2022-f7",
          "paper-tech-2022-f8",
          "paper-tech-2022-f9",
          "paper-tech-2022-f10"
        ]
      },
      {
        "title": "三、名词解释题",
        "short": "名词解释",
        "questionIds": [
          "paper-tech-2022-n1",
          "paper-tech-2022-n2",
          "paper-tech-2022-n3",
          "paper-tech-2022-n4"
        ]
      },
      {
        "title": "四、简答题",
        "short": "简答",
        "questionIds": [
          "paper-tech-2022-e1",
          "paper-tech-2022-e2",
          "paper-tech-2022-e3"
        ]
      },
      {
        "title": "五、应用题",
        "short": "应用",
        "questionIds": [
          "paper-tech-2022-c1",
          "paper-tech-2022-c2"
        ]
      }
    ],
    "questions": [
      {
        "id": "paper-tech-2022-s1",
        "kind": "single",
        "question": "采用全双工通信方式，数据传输的方向性结构为（　）。",
        "answer": "A",
        "explanation": "全双工可同时双向传输。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-system",
            "text": "物理层与信道"
          }
        ],
        "options": [
          "可以在两个方向上同时传输",
          "可以在两个方向上传输，但不能同时进行",
          "只能在一个方向上传输",
          "以上均不对"
        ]
      },
      {
        "id": "paper-tech-2022-s2",
        "kind": "single",
        "question": "采用异步传输方式，设数据位为7位，1位校验位，1位停止位，则其通信效率为（　）。",
        "answer": "B",
        "explanation": "另有1位起始位，共10位，效率7/10。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-system",
            "text": "物理层与信道"
          }
        ],
        "options": [
          "30%",
          "70%",
          "80%",
          "20%"
        ]
      },
      {
        "id": "paper-tech-2022-s3",
        "kind": "single",
        "question": "T1载波的数据传输率为（　）。",
        "answer": "D",
        "explanation": "T1是1.544 Mb/s，E1为2.048 Mb/s。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-mux",
            "text": "多路复用"
          }
        ],
        "options": [
          "1Mbps",
          "10Mbps",
          "2.048Mbps",
          "1.544Mbps"
        ]
      },
      {
        "id": "paper-tech-2022-s4",
        "kind": "single",
        "question": "采用相位幅度调制PAM技术，可以提高数据传输速率，例如采用8种相位，每种相位取2种幅度值，可使一个码元表示的二进制数的位数为（　）。",
        "answer": "D",
        "explanation": "8×2=16种状态，log₂16=4 bit；原题PAM称谓保留，组合幅相调制通常称QAM等。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-modulation",
            "text": "调制"
          }
        ],
        "options": [
          "2位",
          "8位",
          "16位",
          "4位"
        ]
      },
      {
        "id": "paper-tech-2022-s5",
        "kind": "single",
        "question": "若网络形状是由站点和连接站点的链路组成的一个闭合环，则称这种拓扑结构为（　）。",
        "answer": "C",
        "explanation": "闭合环对应环形拓扑。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-topology",
            "text": "拓扑结构"
          }
        ],
        "options": [
          "星型拓扑",
          "总线拓扑",
          "环形拓扑",
          "树形拓扑"
        ]
      },
      {
        "id": "paper-tech-2022-s6",
        "kind": "single",
        "question": "采用海明码纠正一位差错，若信息位为4位，则冗余位至少应为（　）。",
        "answer": "B",
        "explanation": "2^r≥4+r+1，r=3满足8≥8。",
        "tags": [
          {
            "deck": 4,
            "sec": "sec-ch4-src-crc",
            "text": "差错控制"
          }
        ],
        "options": [
          "2位",
          "3位",
          "5位",
          "4位"
        ]
      },
      {
        "id": "paper-tech-2022-s7",
        "kind": "single",
        "question": "在RS-232C接口信号中，数据终端就绪信号的连接方向为（　）。",
        "answer": "A",
        "explanation": "DTR由数据终端设备发向数据电路终接设备。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-system",
            "text": "物理层与信道"
          }
        ],
        "options": [
          "DTE→DCE",
          "DCE→DTE",
          "DCE→DCE",
          "DTE→DTE"
        ]
      },
      {
        "id": "paper-tech-2022-s8",
        "kind": "single",
        "question": "RS-232C的机械特性规定使用的连接器类型为（　）。",
        "answer": "B",
        "explanation": "传统RS-232C教学标准采用25针连接器；实践也常见DE-9。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-system",
            "text": "物理层与信道"
          }
        ],
        "options": [
          "DB-15连接器",
          "DB-25连接器",
          "DB-20连接器",
          "RJ-45连接器"
        ]
      },
      {
        "id": "paper-tech-2022-s9",
        "kind": "single",
        "question": "采用AT命令集对MODEM进行编程设置，现要让MODEM完成“用音频先拨外线(拨0)然后停顿2秒再拨62753321”的操作，则应向MODEM发出的AT命令为（　）。",
        "answer": "C",
        "explanation": "T表示音频拨号，逗号表示暂停（通常默认2秒，可配置）。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-modulation",
            "text": "调制"
          }
        ],
        "options": [
          "ATDP0，62753321",
          "ATDT，62753321",
          "ATDT0，62753321",
          "ATDT0，262753321"
        ]
      },
      {
        "id": "paper-tech-2022-s10",
        "kind": "single",
        "question": "RS-232C的电气特性规定逻辑“1”的电平范围分别为（　）。",
        "answer": "B",
        "explanation": "RS-232逻辑1为负电压，题中B为传统发端电平范围；接收判定阈值另有规定。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-system",
            "text": "物理层与信道"
          }
        ],
        "options": [
          "+5V至+15V",
          "-5V至-15V",
          "0V至+5V",
          "0V至-5V"
        ]
      },
      {
        "id": "paper-tech-2022-s11",
        "kind": "single",
        "question": "若HDLC帧的数据段中出现比特串“01011111001”，则比特填充后的输出为（　）。",
        "answer": "B",
        "explanation": "连续5个1后插入一个0，01011111+0+001=010111110001。",
        "tags": [
          {
            "deck": 4,
            "sec": "sec-ch4-src-basic",
            "text": "帧"
          }
        ],
        "options": [
          "010011111001",
          "010111110001",
          "010111101001",
          "010111110010"
        ]
      },
      {
        "id": "paper-tech-2022-f1",
        "kind": "fill",
        "question": "计算机网络的发展和演变可概括为____、____和开放式标准化网络三个阶段。",
        "answer": "远程联机系统、计算机-计算机网络｜面向终端的计算机网络、计算机互联网络",
        "explanation": "传统发展阶段按远程联机、计算机互联、开放标准化划分。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-definition",
            "text": "网络概述"
          }
        ]
      },
      {
        "id": "paper-tech-2022-f2",
        "kind": "fill",
        "question": "计算机网络的功能主要表现在硬件资源共享、____和____三个方面。",
        "answer": "软件资源共享、信息资源共享｜软件资源共享、数据资源共享",
        "explanation": "硬件、软件、数据/信息是资源共享的三个方面。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-definition",
            "text": "网络概述"
          }
        ]
      },
      {
        "id": "paper-tech-2022-f3",
        "kind": "fill",
        "question": "串行数据通信的方向性结构有三种，即单工、____和____。",
        "answer": "半双工、全双工｜全双工、半双工",
        "explanation": "半双工交替双向，全双工同时双向。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-system",
            "text": "物理层与信道"
          }
        ]
      },
      {
        "id": "paper-tech-2022-f4",
        "kind": "fill",
        "question": "模拟信号传输的基础是载波，载波具有三个要素，即____、____和____。",
        "answer": "幅度、频率、相位｜振幅、频率、相位",
        "explanation": "这三个参数对应基本调制方式。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-modulation",
            "text": "调制"
          }
        ]
      },
      {
        "id": "paper-tech-2022-f5",
        "kind": "fill",
        "question": "数字数据可以针对载波的不同要素或它们的组合进行调制，有三种基本的数字调制形式，即____、____和____。",
        "answer": "ASK、FSK、PSK｜幅移键控、频移键控、相移键控",
        "explanation": "幅度、频率、相位三类键控。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-modulation",
            "text": "调制"
          }
        ]
      },
      {
        "id": "paper-tech-2022-f6",
        "kind": "fill",
        "question": "最常用的两种多路复用技术为____和____，其中前者是同一时间同时传送多路信号，而后者是将一条物理信道按时间分成若干个时间片轮流分配给多个信号使用。",
        "answer": "频分复用、时分复用｜FDM、TDM",
        "explanation": "FDM分频带，TDM分时隙。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-mux",
            "text": "多路复用"
          }
        ]
      },
      {
        "id": "paper-tech-2022-f7",
        "kind": "fill",
        "question": "HDLC有三种不同类型的帧，分别为____、____和____。",
        "answer": "信息帧、监督帧、无编号帧｜I帧、S帧、U帧",
        "explanation": "I帧传信息，S帧监督，U帧控制。",
        "tags": [
          {
            "deck": 4,
            "sec": "sec-ch4-src-basic",
            "text": "帧"
          }
        ]
      },
      {
        "id": "paper-tech-2022-f8",
        "kind": "fill",
        "question": "X.25协议的分组级相当于OSI参考模型中的____层，其主要功能是向主机提供多信道的____服务。",
        "answer": "网络、虚电路｜网络层、虚电路",
        "explanation": "X.25是传统面向连接分组交换协议。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-switch",
            "text": "交换技术"
          }
        ]
      },
      {
        "id": "paper-tech-2022-f9",
        "kind": "fill",
        "question": "到达通信子网中某一部分的分组数量过多，使得该部分乃至整个网络性能下降的现象，称为____现象。严重时甚至导致网络通信业务陷入停顿，即出现____现象。",
        "answer": "拥塞、死锁｜拥塞、拥塞崩溃",
        "explanation": "旧教材可能采用“死锁”称谓；网络拥塞严重可导致吞吐急降，并不必然是严格意义死锁。",
        "tags": [
          {
            "deck": 7,
            "sec": "sec-ch7-src-tcp",
            "text": "TCP"
          }
        ]
      },
      {
        "id": "paper-tech-2022-f10",
        "kind": "fill",
        "question": "OSI的会话层处于____层提供的服务之上，为____层提供服务。其中后者用于在一个对话单元内部实现数据结构化。",
        "answer": "运输、表示｜传输、表示",
        "explanation": "OSI层次为运输→会话→表示。",
        "tags": [
          {
            "deck": 2,
            "sec": "sec-ch2-src-osi",
            "text": "OSI 模型"
          }
        ]
      },
      {
        "id": "paper-tech-2022-n1",
        "kind": "essay",
        "question": "信道容量",
        "answer": "在给定信道条件下能够可靠传输信息的最大速率，通常以bit/s表示。",
        "explanation": "区别信道带宽Hz与容量bit/s。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-capacity",
            "text": "信道容量"
          }
        ]
      },
      {
        "id": "paper-tech-2022-n2",
        "kind": "essay",
        "question": "不归零码",
        "answer": "NRZ，用恒定电平表示码元，在一个码元期间信号不强制返回零电平。",
        "explanation": "存在长连续相同比特时同步困难的问题。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-encoding",
            "text": "编码"
          }
        ]
      },
      {
        "id": "paper-tech-2022-n3",
        "kind": "essay",
        "question": "多路复用",
        "answer": "多个信号共享一条物理信道，通过频率、时间、波长或码等方式分离。",
        "explanation": "提高共享传输资源的利用率。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-mux",
            "text": "多路复用"
          }
        ]
      },
      {
        "id": "paper-tech-2022-n4",
        "kind": "essay",
        "question": "偶校验码",
        "answer": "在信息位后增加校验位，使整个码字中1的总数为偶数。",
        "explanation": "可检测奇数位翻转，不能定位纠正单个错误，也可能漏检偶数位翻转。",
        "tags": [
          {
            "deck": 4,
            "sec": "sec-ch4-src-crc",
            "text": "差错控制"
          }
        ]
      },
      {
        "id": "paper-tech-2022-e1",
        "kind": "essay",
        "question": "简述CSMA技术的P坚持算法规则。",
        "answer": "信道空闲时以概率p发送，以1-p概率延迟一个时隙后重新判断；信道忙时等待至空闲，再按上述规则竞争。",
        "explanation": "P坚持CSMA通常用于时隙化信道。",
        "tags": [
          {
            "deck": 5,
            "sec": "sec-ch5-src-csma",
            "text": "CSMA"
          }
        ]
      },
      {
        "id": "paper-tech-2022-e2",
        "kind": "essay",
        "question": "简述Novell NetWare对文件服务器的共享硬盘提供的5级可靠性措施。",
        "answer": "旧版NetWare教材常列写后读校验、坏块重定向（Hot Fix）、磁盘镜像、磁盘双工、事务跟踪（TTS）等容错手段；不同教材对SFT级别与条目归类存在差异。",
        "explanation": "本题属于旧网络操作系统内容，原卷无答案，五项为常见教材参考口径而非核实的官方评分标准。",
        "tags": [
          {
            "deck": 1,
            "sec": "sec-ch1-src-function",
            "text": "旧教材网络管理与安全（拓展，关联网络功能）"
          }
        ]
      },
      {
        "id": "paper-tech-2022-e3",
        "kind": "essay",
        "question": "简述使用“拨号网络”连接Internet所需进行的准备工作。",
        "answer": "传统拨号接入需要电话线、调制解调器及驱动、拨号网络与TCP/IP配置、ISP提供的拨号号码及账户凭证；设置DNS等网络参数后拨号连接。",
        "explanation": "属于历史接入方式，不按现代家庭宽带配置替换原题。",
        "tags": [
          {
            "deck": 3,
            "sec": "sec-ch3-src-system",
            "text": "物理层与信道"
          }
        ]
      },
      {
        "id": "paper-tech-2022-c1",
        "kind": "essay",
        "question": "<p>如下图，主机A的IP地址为202.116.78.10，子网掩码是255.255.255.128；主机B的IP地址为128.116.78.129，子网掩码是255.255.255.0。则主机A发送一IP数据报给主机B时，是以直接交付还是间接交付的方式发送？对主机A来说，接收此IP数据报的下一站是哪个接口？请给出结论并说明理由。</p><figure class=\"fig\"><svg viewBox=\"0 0 560 180\" role=\"img\" aria-label=\"A、C 经 R1 接口0与接口1连接 B 所在网络\" style=\"width:100%;height:auto\"><line x1=\"65\" y1=\"35\" x2=\"155\" y2=\"85\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"65\" y1=\"145\" x2=\"155\" y2=\"85\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"180\" y1=\"85\" x2=\"260\" y2=\"85\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"300\" y1=\"85\" x2=\"380\" y2=\"85\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"405\" y1=\"85\" x2=\"490\" y2=\"35\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"41\" y=\"20\" width=\"48\" height=\"30\" rx=\"5\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"65\" y=\"40\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">A</text><rect x=\"41\" y=\"130\" width=\"48\" height=\"30\" rx=\"5\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"65\" y=\"150\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">C</text><ellipse cx=\"155\" cy=\"85\" rx=\"25\" ry=\"16\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\"/><text x=\"155\" y=\"89\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">网络</text><rect x=\"256\" y=\"70\" width=\"48\" height=\"30\" rx=\"5\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"280\" y=\"90\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">R1</text><ellipse cx=\"405\" cy=\"85\" rx=\"25\" ry=\"16\" fill=\"var(--panel-solid)\" stroke=\"var(--ink)\"/><text x=\"405\" y=\"89\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">网络</text><rect x=\"466\" y=\"20\" width=\"48\" height=\"30\" rx=\"5\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"490\" y=\"40\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">B</text><text x=\"245\" y=\"75\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">0</text><text x=\"315\" y=\"75\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">1</text></svg><p class=\"fig-cap\">A、C 经 R1 接口0与接口1连接 B 所在网络（按原卷重绘）</p></figure>",
        "answer": "A的网络为202.116.78.0/25；B的目的地址与A掩码相与为128.116.78.128，不相同，因此间接交付，下一站是R1接口0。A通过ARP获取R1接口0的MAC，IP目的仍是B。",
        "explanation": "用发送方掩码判断是否在同网，不能拿B的掩码替代A的掩码。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-forward",
            "text": "路由与转发"
          }
        ]
      },
      {
        "id": "paper-tech-2022-c2",
        "kind": "essay",
        "question": "<p>如下图，路由器R1接口0连接子网1、接口1连接子网2，其中子网1的网络地址是128.30.33.0，子网掩码是255.255.255.128，子网2的网络地址是128.30.33.128，子网掩码是255.255.255.128。请问下面主机和路由器各接口的IP地址配置是否正确？若不正确请指出并说明理由，然后给出正确配置的方法。</p><figure class=\"fig\"><svg viewBox=\"0 0 560 240\" role=\"img\" aria-label=\"子网1、子网2及原卷 IP 地址\" style=\"width:100%;height:auto\"><line x1=\"50\" y1=\"70\" x2=\"455\" y2=\"70\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"190\" y1=\"170\" x2=\"520\" y2=\"170\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><line x1=\"95\" y1=\"42\" x2=\"95\" y2=\"70\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"71\" y=\"12\" width=\"48\" height=\"30\" rx=\"5\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"95\" y=\"32\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">H1</text><text x=\"95\" y=\"8\" font-size=\"12\" text-anchor=\"middle\" fill=\"var(--ink)\">128.30.33.130</text><line x1=\"80\" y1=\"70\" x2=\"80\" y2=\"99\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"56\" y=\"99\" width=\"48\" height=\"30\" rx=\"5\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"80\" y=\"119\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">H2</text><text x=\"80\" y=\"141\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">128.30.33.11</text><line x1=\"270\" y1=\"70\" x2=\"270\" y2=\"105\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"246\" y=\"105\" width=\"48\" height=\"30\" rx=\"5\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"270\" y=\"125\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">R1</text><line x1=\"270\" y1=\"135\" x2=\"270\" y2=\"170\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><text x=\"285\" y=\"92\" font-size=\"11\" text-anchor=\"middle\" fill=\"var(--ink)\">0</text><text x=\"365\" y=\"98\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">128.30.33.254</text><text x=\"285\" y=\"155\" font-size=\"11\" text-anchor=\"middle\" fill=\"var(--ink)\">1</text><text x=\"207\" y=\"154\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">128.30.33.1</text><line x1=\"430\" y1=\"170\" x2=\"430\" y2=\"195\" stroke=\"var(--ink)\" stroke-width=\"1.5\"/><rect x=\"406\" y=\"195\" width=\"48\" height=\"30\" rx=\"5\" stroke=\"var(--ink)\" fill=\"var(--panel-solid)\"/><text x=\"430\" y=\"215\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">H3</text><text x=\"430\" y=\"237\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">128.30.33.138</text><text x=\"410\" y=\"58\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">子网1</text><text x=\"400\" y=\"159\" font-size=\"13\" text-anchor=\"middle\" fill=\"var(--ink)\">子网2</text></svg><p class=\"fig-cap\">子网1、子网2及原卷 IP 地址（按原卷重绘）</p></figure>",
        "answer": "<p>子网1可用.1～.126，子网2可用.129～.254。</p><table class=\"tbl\"><thead><tr><th>设备/接口</th><th>原IP末字节</th><th>是否正确</th><th>示例修正</th></tr></thead><tbody><tr><td>H1</td><td>130</td><td>否，属子网2</td><td>.12</td></tr><tr><td>H2</td><td>11</td><td>是</td><td>保留</td></tr><tr><td>R1接口0</td><td>254</td><td>否，属子网2</td><td>.1</td></tr><tr><td>R1接口1</td><td>1</td><td>否，属子网1</td><td>.129</td></tr><tr><td>H3</td><td>138</td><td>是</td><td>保留</td></tr></tbody></table><p>所有地址前缀均为128.30.33；改正后不得重复。</p>",
        "explanation": "分别按/25检查每个接口，不能只判断前24位相同。",
        "tags": [
          {
            "deck": 6,
            "sec": "sec-ch6-src-subnet",
            "text": "子网划分"
          }
        ]
      }
    ]
  }
];

export default additionalExamPapers;
