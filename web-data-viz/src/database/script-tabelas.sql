create database truco;
use truco;

create table Usuario (
    idUsuario int primary key auto_increment,
    nome      varchar(50) not null,
    email     varchar(50) not nulL unique,
    senha 	  varchar(50) not null,
    criadoEm  datetime not null default current_timestamp
);

create table Grupo (
    idGrupo    int primary key auto_increment,
    nome       varchar(100)  not null,
    modalidade varchar(10) not null,
    criadoEm   datetime not null default current_timestamp,
    check (modalidade in ('Solo','Dupla', 'Trio', 'indefinida'))
);

create table GrupoIntegrante (
    idIntegrante    int not null,
    Usuario_idUsuario int not null,
    primary key (idIntegrante, Usuario_idUsuario),
    foreign key (idIntegrante) references Grupo(idGrupo),
    foreign key (Usuario_idUsuario) references Usuario(idUsuario)
);

create table Partida (
    idPartida              int primary key auto_increment,
    idIntegrante_Vencedor int not null,
    idIntegrante_Perdedor int not null,
    pontosVencedor         int not null,
    pontosPerdedor         int ,
    jogadaEm               datetime not null,
    foreign key (idIntegrante_Vencedor) references Grupo(idGrupo),
    foreign key (idIntegrante_Perdedor) references Grupo(idGrupo),
    check (idIntegrante_Vencedor <> idIntegrante_Perdedor),
    check (pontosPerdedor >= 0 and pontosVencedor > pontosPerdedor)
);