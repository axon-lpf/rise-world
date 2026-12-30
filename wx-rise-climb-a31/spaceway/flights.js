// Only registered courses can replace the standard exit and side view.
const courses=[require('./jupiter')]
module.exports=function flightAt(n){
 for(const course of courses)if(n>=course.stage&&n<=course.last)return course
}
